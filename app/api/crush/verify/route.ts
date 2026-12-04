import { NextResponse } from "next/server";
import { clientIp, readJsonObject, siteOrigin } from "@/lib/request-guards";
import {
  crushKeyWait,
  crushMissesLeft,
  recordCrushKey,
  recordCrushMiss,
  sameCity,
  takeCrushBurst,
} from "@/lib/crush-access";
import { CRUSH_STEPS, type CrushStep } from "@/lib/crush-shared";
import { getCrushSettings } from "@/lib/crush-store";
import { escapeHtml, isPreviewAllowed, sendMail } from "@/lib/mailer";
import {
  RESEND_COOLDOWN_S,
  createMagicChallenge,
  normalizeEmail,
  recordSend,
  sendRetryAfter,
} from "@/lib/visitor-auth";

export const dynamic = "force-dynamic";

function hoursFrom(seconds: number): string {
  const hours = Math.ceil(seconds / 3600);
  return hours <= 1 ? "about an hour" : `about ${String(hours)} hours`;
}

function tooMany(error: string, retryAfter: number): NextResponse {
  return NextResponse.json(
    { error, retryAfter, locked: true },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

/**
 * POST { step, month, city, email } — the crush door, one question at a time.
 * Each step re-checks the answers before it (the server keeps no state), so
 * a wrong answer stops the visitor right there. Only the last step, with all
 * three right, sends a sign-in key, and only ever to the address the author
 * set. Wrong answers are capped per visitor per day; key emails per day.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: { step?: unknown; month?: unknown; city?: unknown; email?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const step: CrushStep = CRUSH_STEPS.includes(body.step as CrushStep) ? (body.step as CrushStep) : "email";

  const ip = clientIp(request);
  let settings: Awaited<ReturnType<typeof getCrushSettings>>;
  let misses: Awaited<ReturnType<typeof crushMissesLeft>>;
  let burst: number;
  try {
    settings = await getCrushSettings();
    [misses, burst] = await Promise.all([crushMissesLeft(ip), takeCrushBurst(ip)]);
  } catch {
    return NextResponse.json({ error: "This door isn’t open yet." }, { status: 503 });
  }
  if (!settings.email) return NextResponse.json({ error: "This door isn’t open yet." }, { status: 503 });
  if (misses.left === 0) {
    return tooMany(
      `That’s all the guesses for today. Sleep on it and come back in ${hoursFrom(misses.retryAfter)}.`,
      misses.retryAfter,
    );
  }
  if (burst > 0) return tooMany("Slow down a little. Try again in a minute.", burst);

  // Check this step and every one before it.
  const at = CRUSH_STEPS.indexOf(step);
  const month = typeof body.month === "number" ? body.month : NaN;
  const city = typeof body.city === "string" ? body.city : "";
  const email = normalizeEmail(body.email);
  const right =
    month === settings.month &&
    (at < 1 || sameCity(city, settings.city)) &&
    (at < 2 || email === settings.email);
  if (!right) {
    let left: number;
    try {
      left = await recordCrushMiss(ip);
    } catch {
      return NextResponse.json({ error: "This door isn’t open yet." }, { status: 503 });
    }
    return NextResponse.json({ wrong: true, step, left }, { status: 401 });
  }
  if (step !== "email") return NextResponse.json({ ok: true, step, left: misses.left });

  // All three right: send the key, within the crush's daily allowance.
  let keyWait: number;
  try {
    keyWait = await crushKeyWait();
  } catch {
    return NextResponse.json({ error: "This door isn’t open yet." }, { status: 503 });
  }
  if (keyWait > 0) {
    return tooMany(
      `A key already went out a few times today. Check that inbox (and spam), or come back in ${hoursFrom(keyWait)}.`,
      keyWait,
    );
  }
  const cooldown = sendRetryAfter(settings.email, ip);
  if (cooldown > 0) {
    return NextResponse.json(
      { error: `A key just went out. Wait ${String(cooldown)}s before asking for another.`, retryAfter: cooldown },
      { status: 429, headers: { "Retry-After": String(cooldown) } },
    );
  }

  const { challenge, linkToken, code } = createMagicChallenge(settings.email);
  const origin = siteOrigin(request);
  const link = `${origin}/api/auth/verify?token=${encodeURIComponent(linkToken)}&next=${encodeURIComponent("/crush")}`;
  const hello = settings.name ? `Hi ${settings.name},` : "Hi,";

  const sent = await sendMail({
    to: settings.email,
    subject: `Your key: ${code}`,
    text: `${hello}\n\nYour key is ${code}\n\nOr open this link:\n${link}\n\nIt expires in 15 minutes.\n\nC.\n\nIf you didn't request this code, please disregard this email.`,
    html: `<div style="font-family:Georgia,serif;color:#1a1714;max-width:460px">
<p style="font-style:italic;font-size:18px;color:#a8422b">${escapeHtml(hello)}</p>
<p>Someone left a few letters for you. Here’s your key:</p>
<p style="font-size:32px;letter-spacing:8px;margin:8px 0 20px">${code}</p>
<p><a href="${escapeHtml(link)}" style="color:#a8422b">Or tap here to come in →</a></p>
<p style="color:#6e655b;font-size:13px">Expires in 15 minutes.</p>
<p style="color:#6e655b;font-size:13px">If you didn’t request this code, please disregard this email.</p>
</div>`,
  });

  if (!sent && !isPreviewAllowed()) {
    return NextResponse.json({ error: "Couldn’t send the key right now. Try again in a minute." }, { status: 502 });
  }
  recordSend(settings.email, ip);
  await recordCrushKey().catch(() => undefined);

  return NextResponse.json({
    ok: true,
    challenge,
    cooldown: RESEND_COOLDOWN_S,
    // Demo mode only (no email provider configured).
    preview: sent ? undefined : { code },
  });
}
