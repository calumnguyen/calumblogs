import { createHmac, timingSafeEqual } from "node:crypto";
import { redis, redisConfig } from "@/lib/redis-store";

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
};

export function hasSubscriberStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== "production";
}

function memory(): Map<string, Subscriber> {
  state.mementoSubs ??= new Map();
  return state.mementoSubs;
}

export async function getSubscriber(email: string): Promise<Subscriber | null> {
  const config = redisConfig();
  if (config) {
    const raw = (await redis(config, ["HGET", SUBS_KEY, email])) as string | null;
    return raw ? (JSON.parse(raw) as Subscriber) : null;
  }
  return memory().get(email) ?? null;
}

export async function putSubscriber(sub: Subscriber): Promise<void> {
  const config = redisConfig();
  if (config) {
    await redis(config, ["HSET", SUBS_KEY, sub.email, JSON.stringify(sub)]);
  } else if (process.env.NODE_ENV !== "production") {
    memory().set(sub.email, sub);
  } else {
    throw new Error("Subscriber storage is unavailable");
  }
}

export async function removeSubscriber(email: string): Promise<boolean> {
  const config = redisConfig();
  if (config) return Number(await redis(config, ["HDEL", SUBS_KEY, email])) > 0;
  return memory().delete(email);
}

/** Everyone, newest first. */
export async function listSubscribers(): Promise<Subscriber[]> {
  const config = redisConfig();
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
  const config = redisConfig();
  if (config) {
    const raw = ((await redis(config, ["LRANGE", SENT_KEY, 0, 49])) as string[] | null) ?? [];
    return raw.map((r) => JSON.parse(r) as SentLetter);
  }
  return state.mementoSent ?? [];
}

export async function recordSent(letter: SentLetter): Promise<void> {
  const config = redisConfig();
  if (config) {
    await redis(config, ["LPUSH", SENT_KEY, JSON.stringify(letter)]);
    await redis(config, ["LTRIM", SENT_KEY, 0, 49]);
  } else {
    state.mementoSent = [letter, ...(state.mementoSent ?? [])].slice(0, 50);
  }
}

/* ---- signed links ---- */

type Purpose = "confirm" | "unsubscribe";

function secret(): string {
  return process.env.AUTH_SECRET ?? process.env.ADMIN_WRITE_PASSWORD ?? "memento-mori-dev-secret";
}

function sign(purpose: Purpose, email: string): string {
  return createHmac("sha256", secret()).update(`subs:${purpose}:${email}`).digest("base64url");
}

/** email + signature, URL-safe. Unsubscribe links never expire. */
export function subscriberToken(purpose: Purpose, email: string): string {
  return `${Buffer.from(email).toString("base64url")}.${sign(purpose, email)}`;
}

export function readSubscriberToken(purpose: Purpose, token: string): string | null {
  const [rawEmail = "", signature = ""] = token.split(".");
  let email: string;
  try {
    email = Buffer.from(rawEmail, "base64url").toString("utf8");
  } catch {
    return null;
  }
  if (!email.includes("@")) return null;
  const expected = Buffer.from(sign(purpose, email));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return email;
}

export function siteOrigin(request: Request): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin).replace(/\/+$/, "");
}
