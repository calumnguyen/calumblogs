import { NextResponse } from "next/server";
import { clientIp, readJsonObject, siteOrigin } from "@/lib/request-guards";
import { sameCity, takeCrushTry } from "@/lib/crush-access";
import { getCrushSettings } from "@/lib/crush-store";
import { escapeHtml, isPreviewAllowed, sendMail } from "@/lib/mailer";
import { RESEND_COOLDOWN_S, createMagicChallenge, normalizeEmail, recordSend } from "@/lib/visitor-auth";

export const dynamic = "force-dynamic";

/**
 * POST { month, city, email } — the three questions at the crush door. All
 * three right sends a sign-in key to the crush's address (the one the author
 * set, never one typed here). Which answer was wrong is never said.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: { month?: unknown; city?: unknown; email?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const ip = clientIp(request);
  let wait: number;
  let settings: Awaited<ReturnType<typeof getCrushSettings>>;
  try {
    wait = await takeCrushTry(ip);
    settings = await getCrushSettings();
  } catch {
    return NextResponse.json({ error: "This door isn’t open yet." }, { status: 503 });
  }
  if (!settings.email) return NextResponse.json({ error: "This door isn’t open yet." }, { status: 503 });
  if (wait > 0) {
    const minutes = Math.ceil(wait / 60);
    return NextResponse.json(
      { error: `Too many tries. Take a breath and come back in ${String(minutes)} min.`, retryAfter: wait },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  const month = typeof body.month === "number" ? body.month : NaN;
  const city = typeof body.city === "string" ? body.city : "";
  const email = normalizeEmail(body.email);
  if (month !== settings.month || !sameCity(city, settings.city) || email !== settings.email) {
    return NextResponse.json({ error: "Hmm, that’s not quite it. Check your answers and try again." }, { status: 401 });
  }

  const { challenge, linkToken, code } = createMagicChallenge(settings.email);
  const origin = siteOrigin(request);
  const link = `${origin}/api/auth/verify?token=${encodeURIComponent(linkToken)}&next=${encodeURIComponent("/crush")}`;
  const hello = settings.name ? `Hi ${settings.name},` : "Hi,";

  const sent = await sendMail({
    to: settings.email,
    subject: `Your key: ${code}`,
    text: `${hello}\n\nYour key is ${code}\n\nOr open this link:\n${link}\n\nIt expires in 15 minutes.\n\nC.`,
    html: `<div style="font-family:Georgia,serif;color:#1a1714;max-width:460px">
<p style="font-style:italic;font-size:18px;color:#a8422b">${escapeHtml(hello)}</p>
<p>Someone left a few letters for you. Here’s your key:</p>
<p style="font-size:32px;letter-spacing:8px;margin:8px 0 20px">${code}</p>
<p><a href="${escapeHtml(link)}" style="color:#a8422b">Or tap here to come in →</a></p>
<p style="color:#6e655b;font-size:13px">Expires in 15 minutes.</p>
</div>`,
  });

  if (!sent && !isPreviewAllowed()) {
    return NextResponse.json({ error: "Couldn’t send the key right now. Try again in a minute." }, { status: 502 });
  }
  recordSend(settings.email, ip);

  return NextResponse.json({
    ok: true,
    challenge,
    cooldown: RESEND_COOLDOWN_S,
    // Demo mode only (no email provider configured).
    preview: sent ? undefined : { code },
  });
}
