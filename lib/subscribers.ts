import { createHmac, timingSafeEqual } from "node:crypto";
import { redis, redisConfig, redisWithDevFallback } from "@/lib/redis-store";
import { authSecret } from "@/lib/secret";

/*
 * Email subscribers: people who asked to hear when there's new writing.
 * Double opt-in (a confirm link) unless they're already signed in with that
 * address. Confirm and unsubscribe links are signed, so they need no lookup
 * table and can't be forged for someone else's address.
 */

export interface Subscriber {
  email: string;
  confirmed: boolean;
  createdAt: number;
  confirmedAt?: number;
}

/** A letter the author sent, kept for the history list. */
export interface SentLetter {
  id: string;
  subject: string;
  sentAt: number;
  count: number;
}

const SUBS_KEY = "memento:subscribers";
const SENT_KEY = "memento:letters:sent";

const state = globalThis as typeof globalThis & {
  mementoSubs?: Map<string, Subscriber>;
  mementoSent?: SentLetter[];
  mementoLetterAttempts?: Map<string, LetterAttempt>;
};

export function hasSubscriberStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== "production";
}

function memory(): Map<string, Subscriber> {
  state.mementoSubs ??= new Map();
  return state.mementoSubs;
}

export async function getSubscriber(email: string): Promise<Subscriber | null> {
  const config = redisWithDevFallback();
  if (config) {
    const raw = (await redis(config, ["HGET", SUBS_KEY, email])) as string | null;
    return raw ? (JSON.parse(raw) as Subscriber) : null;
  }
  return memory().get(email) ?? null;
}

export async function putSubscriber(sub: Subscriber): Promise<void> {
  const config = redisWithDevFallback();
  if (config) {
    await redis(config, ["HSET", SUBS_KEY, sub.email, JSON.stringify(sub)]);
  } else {
    memory().set(sub.email, sub);
  }
}

export async function putPendingSubscriber(sub: Subscriber): Promise<boolean> {
  const config = redisWithDevFallback();
  if (config) {
    const saved = await redis(config, [
      "EVAL",
      `local value = redis.call("HGET", KEYS[1], ARGV[1])
       if value and cjson.decode(value).confirmed == true then return 0 end
       redis.call("HSET", KEYS[1], ARGV[1], ARGV[2])
       return 1`,
      1,
      SUBS_KEY,
      sub.email,
      JSON.stringify(sub),
    ]);
    return saved === 1;
  }
  if (memory().get(sub.email)?.confirmed) return false;
  memory().set(sub.email, sub);
  return true;
}

export async function removeSubscriber(email: string): Promise<boolean> {
  const config = redisWithDevFallback();
  if (config) return Number(await redis(config, ["HDEL", SUBS_KEY, email])) > 0;
  return memory().delete(email);
}

/** Everyone, newest first. */
export async function listSubscribers(): Promise<Subscriber[]> {
  const config = redisWithDevFallback();
  let list: Subscriber[] = [];
  if (config) {
    const flat = ((await redis(config, ["HGETALL", SUBS_KEY])) as string[] | null) ?? [];
    for (let i = 1; i < flat.length; i += 2) {
      try {
        list.push(JSON.parse(flat[i] ?? "") as Subscriber);
      } catch {
        // skip a damaged entry
      }
    }
  } else {
    list = [...memory().values()];
  }
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export async function listSent(): Promise<SentLetter[]> {
  const config = redisWithDevFallback();
  if (config) {
    const raw = ((await redis(config, ["LRANGE", SENT_KEY, 0, 49])) as string[] | null) ?? [];
    return raw.map((r) => {
      const { id, subject, sentAt, count } = JSON.parse(r) as SentLetter;
      return { id, subject, sentAt, count };
    });
  }
  return state.mementoSent ?? [];
}

export interface LetterAttempt {
  startedAt: number;
  audience: string;
  count: number;
  attempted: number;
  recipients: number;
}

const ATTEMPT_WINDOW_S = 24 * 60 * 60;

function letterAttempts(): Map<string, LetterAttempt> {
  state.mementoLetterAttempts ??= new Map();
  return state.mementoLetterAttempts;
}

export async function getLetterAttempt(id: string): Promise<LetterAttempt | undefined> {
  const config = redisWithDevFallback();
  if (config) {
    const raw = (await redis(config, ["GET", `memento:letters:attempt:${id}`])) as string | null;
    return raw ? (JSON.parse(raw) as LetterAttempt) : undefined;
  }
  const attempt = letterAttempts().get(id);
  if (attempt?.count && Date.now() - attempt.startedAt >= ATTEMPT_WINDOW_S * 1000) return undefined;
  return attempt;
}

export async function recordLetterAttempt(id: string, attempt: LetterAttempt, sent?: SentLetter): Promise<void> {
  const config = redisWithDevFallback();
  if (config) {
    await redis(config, [
      "EVAL",
      `redis.call("SET", KEYS[1], ARGV[1])
       if tonumber(ARGV[2]) > 0 then redis.call("EXPIRE", KEYS[1], ARGV[3]) end
       if ARGV[4] ~= "" then
         redis.call("LPUSH", KEYS[2], ARGV[4])
         redis.call("LTRIM", KEYS[2], 0, 49)
       end
       return 1`,
      2,
      `memento:letters:attempt:${id}`,
      SENT_KEY,
      JSON.stringify(attempt),
      attempt.count,
      ATTEMPT_WINDOW_S,
      sent ? JSON.stringify({ ...sent, attempted: attempt.attempted, recipients: attempt.recipients }) : "",
    ]);
  } else {
    letterAttempts().set(id, attempt);
    if (sent) state.mementoSent = [sent, ...(state.mementoSent ?? [])].slice(0, 50);
  }
}

/* ---- signed links ---- */

type Purpose = "confirm" | "unsubscribe";
const CONFIRM_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sign(purpose: Purpose, email: string, issuedAt?: string): string {
  const data = issuedAt === undefined ? email : `${email}:${issuedAt}`;
  return createHmac("sha256", authSecret()).update(`subs:${purpose}:${data}`).digest("base64url");
}

/** Keep the original unsubscribe format so links already in inboxes stay valid. */
export function subscriberToken(purpose: Purpose, email: string): string {
  const rawEmail = Buffer.from(email).toString("base64url");
  if (purpose === "unsubscribe") return `${rawEmail}.${sign(purpose, email)}`;
  const issuedAt = String(Date.now());
  return `${rawEmail}.${issuedAt}.${sign(purpose, email, issuedAt)}`;
}

export function readSubscriberToken(purpose: Purpose, token: string): string | null {
  const parts = token.split(".");
  const [rawEmail = "", second = "", third] = parts;
  if (parts.length !== 2 && (purpose !== "confirm" || parts.length !== 3 || !third)) return null;
  const email = Buffer.from(rawEmail, "base64url").toString("utf8");
  if (!email.includes("@")) return null;

  // Legacy confirm links have no timestamp and retain their original validity.
  const issuedAt = third === undefined ? undefined : second;
  if (issuedAt !== undefined) {
    const age = Date.now() - Number(issuedAt);
    if (!/^\d{13}$/.test(issuedAt) || age < 0 || age > CONFIRM_TTL_MS) return null;
  }
  const expected = Buffer.from(sign(purpose, email, issuedAt));
  const given = Buffer.from(third ?? second);
  return expected.length === given.length && timingSafeEqual(expected, given) ? email : null;
}
