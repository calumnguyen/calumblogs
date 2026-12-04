import { NextResponse } from "next/server";
import {
  RESEND_COOLDOWN_S,
  createMagicChallenge,
  normalizeEmail,
  recordSend,
  safeNextPath,
  sendRetryAfter,
} from "@/lib/visitor-auth";
import { escapeHtml, isMailConfigured, isPreviewAllowed, sendMail } from "@/lib/mailer";
import { isAuthorEmail, isAuthorPasscodeConfigured } from "@/lib/admin-auth";

/** POST { email, next } → emails a magic link + 6-digit key. */
export async function POST(request: Request): Promise<NextResponse> {
  let body: { email?: unknown; next?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return NextResponse.json(
      { error: "That doesn't look like an email address." },
      { status: 400 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";
  const wait = sendRetryAfter(email, ip);
  if (wait > 0) {
    return NextResponse.json(
      {
        error: `Hang on. You can ask for another key in ${String(wait)}s.`,
        retryAfter: wait,
      },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  const next = safeNextPath(body.next);
  const { challenge, linkToken, code } = createMagicChallenge(email);
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const link = `${origin}/api/auth/verify?token=${encodeURIComponent(
    linkToken,
  )}&next=${encodeURIComponent(next)}`;

  const author = isAuthorEmail(email);
  const authorPasscode = author && !isMailConfigured() && isAuthorPasscodeConfigured();
  const sent = await sendMail({
    to: email,
    subject: `Your key to memento-mori: ${code}`,
    text: `Your magic key is ${code}\n\nOr open this link to sign in:\n${link}\n\nIt expires in 15 minutes. If you didn't ask for this, ignore this email.`,
    html: `<div style="font-family:Georgia,serif;color:#1a1714;max-width:460px">
<p style="font-style:italic;font-size:18px">memento-mori</p>
<p>Your magic key:</p>
<p style="font-size:32px;letter-spacing:8px;margin:8px 0 20px">${code}</p>
<p><a href="${escapeHtml(link)}" style="color:#a8422b">Or tap here to come in →</a></p>
<p style="color:#6e655b;font-size:13px">Expires in 15 minutes. If you didn't ask for this, you can ignore it.</p>
</div>`,
  });

  if (!sent && !authorPasscode && !isPreviewAllowed()) {
    return NextResponse.json(
      { error: "Couldn't send the email right now. Try again in a minute." },
      { status: 502 },
    );
  }

  recordSend(email, ip);

  // The author can use the configured passcode while email is unconfigured.
  if (author) {
    return NextResponse.json({
      ok: true,
      challenge,
      cooldown: RESEND_COOLDOWN_S,
      authorPasscode,
    });
  }

  return NextResponse.json({
    ok: true,
    challenge,
    cooldown: RESEND_COOLDOWN_S,
    // Demo mode only (no email provider configured): expose the key/link.
    preview: sent ? undefined : { code, link },
  });
}
