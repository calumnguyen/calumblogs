/**
 * Tiny Resend wrapper (no SDK). Set RESEND_API_KEY + MAIL_FROM to deliver.
 * Without a key, mail isn't sent and callers fall back to demo behaviour.
 */

interface MailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export function isMailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && mailFrom());
}

export function mailFrom(): string | undefined {
  const from = process.env.MAIL_FROM?.trim();
  if (from) return from;
  return process.env.NODE_ENV === "production" ? undefined : "memento-mori <onboarding@resend.dev>";
}

export async function sendMail(input: MailInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = mailFrom();
  if (!key || !from) return false;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
      reply_to: input.replyTo,
    }),
  });

  if (!res.ok) {
    console.error("[mailer] Resend error", res.status);
    return false;
  }
  return true;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Demo preview: when email isn't configured, hand the link/key back to the
 * browser so the flow can be tried end-to-end. Turn off with
 * MAGIC_LINK_PREVIEW=off once RESEND_API_KEY is set (it's ignored then anyway).
 */
export function isPreviewAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && !isMailConfigured() && process.env.MAGIC_LINK_PREVIEW !== "off";
}
