import { randomUUID } from "node:crypto";
import { letterHtml, letterText, type LetterInput } from "@/lib/email-letter";
import { redis, redisWithDevFallback } from "@/lib/redis-store";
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

function build(letter: Letter, origin: string, email: string, from: string): Record<string, unknown> {
  const links = unsubscribeLinks(origin, email);
  const input: LetterInput = { ...letter, siteUrl: origin, unsubscribeUrl: links.page };
  return {
    from,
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

const LOCK_KEY = "memento:letters:send-lock";
let sending = false;

/** The lease outlives the route deadline. Only its owner may release it. */
export async function withLetterLock<T>(send: () => Promise<T>): Promise<T | null> {
  const config = redisWithDevFallback();
  if (!config) {
    if (sending) return null;
    sending = true;
    try {
      return await send();
    } finally {
      sending = false;
    }
  }

  const owner = randomUUID();
  if ((await redis(config, ["SET", LOCK_KEY, owner, "NX", "EX", 75])) !== "OK") return null;
  try {
    return await send();
  } finally {
    await redis(config, [
      "EVAL",
      `if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) end return 0`,
      1,
      LOCK_KEY,
      owner,
    ]).catch(() => undefined);
  }
}

/** Sends ordered batches with stable provider keys and counts accepted email IDs. */
export async function sendLetter(
  letter: Letter,
  id: string,
  origin: string,
  emails: string[],
  from: string,
  deadline: number,
): Promise<{ count: number; attempted: number }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { count: 0, attempted: 0 };
  let count = 0;
  let attempted = 0;
  for (let i = 0; i < emails.length; i += BATCH) {
    const chunk = emails.slice(i, i + BATCH);
    const body = JSON.stringify(chunk.map((email) => build(letter, origin, email, from)));
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    attempted += chunk.length;
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `letter/${id}/${String(i / BATCH)}`,
          "x-batch-validation": "strict",
        },
        body,
        signal: AbortSignal.timeout(Math.min(5000, remaining)),
      });
      if (!res.ok) {
        console.error("[newsletter] Resend batch error", res.status);
        continue;
      }
      const result = (await res.json()) as { data?: { id?: string }[] };
      count += (result.data ?? []).filter((entry) => typeof entry.id === "string" && entry.id.length > 0).length;
    } catch {
      console.error("[newsletter] Resend batch response unavailable");
    }
  }
  return { count, attempted };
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
