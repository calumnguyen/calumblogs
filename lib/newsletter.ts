import { letterHtml, letterText, type LetterInput } from "@/lib/email-letter";
import { subscriberToken } from "@/lib/subscribers";

/*
 * Sending letters. Uses Resend's batch endpoint (up to 100 emails a call), one
 * email per subscriber so each carries its own unsubscribe link, plus the
 * List-Unsubscribe headers Gmail and Apple Mail turn into a one-click button.
 */

const BATCH = 100;

export interface Letter {
  subject: string;
  preheader?: string;
  body: string;
  cta?: { label: string; url: string } | null;
}

export function unsubscribeLinks(origin: string, email: string): { page: string; oneClick: string } {
  const token = encodeURIComponent(subscriberToken("unsubscribe", email));
  return { page: `${origin}/unsubscribe?token=${token}`, oneClick: `${origin}/api/unsubscribe?token=${token}` };
}

function build(letter: Letter, origin: string, email: string): Record<string, unknown> {
  const links = unsubscribeLinks(origin, email);
  const input: LetterInput = { ...letter, siteUrl: origin, unsubscribeUrl: links.page };
  return {
    from: process.env.MAIL_FROM ?? "memento-mori <onboarding@resend.dev>",
    to: [email],
    subject: letter.subject,
    html: letterHtml(input),
    text: letterText(input),
    headers: {
      "List-Unsubscribe": `<${links.oneClick}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

/** Sends to every address; returns how many Resend accepted. */
export async function sendLetter(letter: Letter, origin: string, emails: string[]): Promise<number> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  let accepted = 0;
  for (let i = 0; i < emails.length; i += BATCH) {
    const chunk = emails.slice(i, i + BATCH);
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(chunk.map((email) => build(letter, origin, email))),
    });
    if (res.ok) {
      accepted += chunk.length;
    } else {
      console.error("[newsletter] Resend batch error", res.status, await res.text());
    }
  }
  return accepted;
}

/** Validates the composer's input. */
export function cleanLetter(raw: unknown): Letter | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const subject = typeof r.subject === "string" ? r.subject.trim().slice(0, 140) : "";
  const body = typeof r.body === "string" ? r.body.trim().slice(0, 20000) : "";
  const preheader = typeof r.preheader === "string" ? r.preheader.trim().slice(0, 160) : "";
  let cta: Letter["cta"] = null;
  if (r.cta && typeof r.cta === "object") {
    const c = r.cta as Record<string, unknown>;
    const label = typeof c.label === "string" ? c.label.trim().slice(0, 60) : "";
    const url = typeof c.url === "string" ? c.url.trim() : "";
    if (label && /^https?:\/\//i.test(url)) cta = { label, url };
  }
  if (!subject || body.length < 2) return null;
  return { subject, body, preheader: preheader || undefined, cta };
}
