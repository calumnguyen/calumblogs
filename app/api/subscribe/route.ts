import { NextResponse } from "next/server";
import { escapeHtml, isPreviewAllowed, sendMail } from "@/lib/mailer";
import {
  getSubscriber,
  hasSubscriberStorage,
  putSubscriber,
  siteOrigin,
  subscriberToken,
} from "@/lib/subscribers";
import { getVisitorEmail, normalizeEmail } from "@/lib/visitor-auth";

export const dynamic = "force-dynamic";

const RESEND_AFTER_MS = 60_000;

/**
 * POST { email } — ask to hear about new writing. Signed in with the same
 * address? You're on the list right away. Otherwise a confirm link goes out,
 * so nobody can sign someone else up.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!hasSubscriberStorage()) {
    return NextResponse.json({ error: "Letters aren’t set up yet." }, { status: 503 });
  }
  let body: { email?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = normalizeEmail(body.email);
  if (!email) return NextResponse.json({ error: "That email doesn’t look right." }, { status: 400 });

  const existing = await getSubscriber(email);
  if (existing?.confirmed) return NextResponse.json({ ok: true, status: "subscribed" });

  const now = Date.now();
  try {
    if ((await getVisitorEmail()) === email) {
      await putSubscriber({ email, confirmed: true, createdAt: existing?.createdAt ?? now, confirmedAt: now });
      return NextResponse.json({ ok: true, status: "subscribed" });
    }
    // Don't send a pile of confirm emails to one inbox.
    if (existing && now - existing.createdAt < RESEND_AFTER_MS) {
      return NextResponse.json({ ok: true, status: "pending" });
    }
    await putSubscriber({ email, confirmed: false, createdAt: now });
  } catch (error) {
    console.error("[subscribe] storage", error);
    return NextResponse.json({ error: "Couldn’t save that. Try again." }, { status: 500 });
  }

  const origin = siteOrigin(request);
  const link = `${origin}/api/subscribe/confirm?token=${encodeURIComponent(subscriberToken("confirm", email))}`;
  const sent = await sendMail({
    to: email,
    subject: "One tap to confirm",
    text: `Hi,\n\nTap this to start getting a short letter when there's new writing on memento-mori:\n${link}\n\nIf this wasn't you, ignore it and nothing happens.\n\nC.`,
    html: `<div style="font-family:Georgia,serif;color:#1d1a16;max-width:460px;line-height:1.6">
<p style="font-style:italic;font-size:20px">memento-mori</p>
<p>Tap below and you’ll get a short letter whenever there’s new writing. Nothing else.</p>
<p style="margin:24px 0"><a href="${escapeHtml(link)}" style="background:#1d1a16;color:#fbf8f3;padding:12px 22px;border-radius:999px;text-decoration:none;font-family:Helvetica,Arial,sans-serif;font-size:14px">Yes, send me letters</a></p>
<p style="color:#8a8075;font-size:13px">If this wasn’t you, ignore it and nothing happens.</p>
</div>`,
  });
  if (!sent && !isPreviewAllowed()) {
    return NextResponse.json({ error: "Couldn’t send the confirm email. Try again in a minute." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, status: "pending", preview: sent ? undefined : { link } });
}
