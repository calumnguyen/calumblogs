import { isAuthorEmail } from "@/lib/admin-auth";
import { getCrushSettings, hasCrushStorage, type CrushSettings } from "@/lib/crush-store";
import { CRUSH_DAILY_KEYS, CRUSH_DAILY_MISSES } from "@/lib/crush-shared";
import { takeRateLimit } from "@/lib/rate-limit";
import { redis, redisWithDevFallback } from "@/lib/redis-store";
import { getVisitorEmail } from "@/lib/visitor-auth";

/** Calum's own address always gets in, whatever AUTHOR_EMAIL is set to. */
const CALUM = "calumengee@gmail.com";

export type CrushViewer = { kind: "crush"; name: string } | { kind: "author"; name: string } | null;

/** Who may read the crush corner: the crush, or Calum. */
export function crushViewerFor(email: string | null, settings: CrushSettings): CrushViewer {
  if (!email) return null;
  const e = email.trim().toLowerCase();
  if (settings.email && e === settings.email) return { kind: "crush", name: settings.name };
  if (e === CALUM || isAuthorEmail(e)) return { kind: "author", name: settings.name };
  return null;
}

export async function currentCrushViewer(): Promise<CrushViewer> {
  const email = await getVisitorEmail();
  if (!email || !hasCrushStorage()) return null;
  const settings = await getCrushSettings().catch(() => null);
  return settings ? crushViewerFor(email, settings) : null;
}

/**
 * A hint, not the address: first letter, the last two before the @, the @,
 * the domain's first letter and its ending. a********01@i*****.com
 */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  const dot = domain.indexOf(".");
  const name = dot > 0 ? domain.slice(0, dot) : domain;
  const ending = dot > 0 ? domain.slice(dot) : "";
  const head = local.slice(0, 1);
  const tail = local.length > 3 ? local.slice(-2) : "";
  const hidden = "*".repeat(Math.max(local.length - head.length - tail.length, 1));
  return `${head}${hidden}${tail}@${name.slice(0, 1)}${"*".repeat(Math.max(name.length - 1, 1))}${ending}`;
}

export function sameCity(a: string, b: string): boolean {
  const norm = (s: string): string => s.toLowerCase().replace(/[^a-z]/g, "");
  return norm(a) === norm(b);
}

/*
 * Guessing is slow on purpose. Each visitor (by IP) gets CRUSH_DAILY_MISSES
 * wrong answers a day, and the crush's inbox gets at most CRUSH_DAILY_KEYS
 * key emails a day, whoever asks, so someone who knows the answers can't
 * flood it. A pass never counts against the visitor.
 */
const DAY_S = 24 * 60 * 60;
const BURST_WINDOW_S = 60;
const BURST_MAX = 20;

const missKey = (ip: string): string => `memento:crush:misses:${ip}`;
const KEYS_SENT = "memento:crush:keys-sent";

const counters = new Map<string, { count: number; until: number }>();

/** How many times this counter went up in its current window, and seconds left in it. */
async function readCounter(key: string): Promise<{ count: number; ttl: number }> {
  const config = redisWithDevFallback();
  if (config) {
    const [count, ttl] = (await redis(config, [
      "EVAL",
      'return {tonumber(redis.call("GET", KEYS[1]) or "0"), redis.call("TTL", KEYS[1])}',
      1,
      key,
    ])) as unknown[];
    return { count: Number(count ?? 0), ttl: Math.max(Number(ttl ?? 0), 0) };
  }
  const entry = counters.get(key);
  if (!entry || entry.until <= Date.now()) return { count: 0, ttl: 0 };
  return { count: entry.count, ttl: Math.ceil((entry.until - Date.now()) / 1000) };
}

async function bumpCounter(key: string, windowS: number): Promise<number> {
  const config = redisWithDevFallback();
  if (config) {
    return Number(
      await redis(config, [
        "EVAL",
        'local c = redis.call("INCR", KEYS[1]) if redis.call("TTL", KEYS[1]) < 0 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end return c',
        1,
        key,
        windowS,
      ]),
    );
  }
  const now = Date.now();
  const entry = counters.get(key);
  if (!entry || entry.until <= now) {
    counters.set(key, { count: 1, until: now + windowS * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

/** Wrong answers left today for this visitor, and when the count resets. */
export async function crushMissesLeft(ip: string): Promise<{ left: number; retryAfter: number }> {
  const { count, ttl } = await readCounter(missKey(ip));
  return { left: Math.max(CRUSH_DAILY_MISSES - count, 0), retryAfter: ttl };
}

/** Records a wrong answer; returns how many are left today. */
export async function recordCrushMiss(ip: string): Promise<number> {
  return Math.max(CRUSH_DAILY_MISSES - (await bumpCounter(missKey(ip), DAY_S)), 0);
}

/** Seconds until another key email may go to the crush today, or 0. */
export async function crushKeyWait(): Promise<number> {
  const { count, ttl } = await readCounter(KEYS_SENT);
  return count >= CRUSH_DAILY_KEYS ? Math.max(ttl, 1) : 0;
}

export async function recordCrushKey(): Promise<void> {
  await bumpCounter(KEYS_SENT, DAY_S);
}

/** A short burst guard so the step checks can't be hammered, even right ones. */
export function takeCrushBurst(ip: string): Promise<number> {
  return takeRateLimit(`memento:crush:burst:${ip}`, BURST_WINDOW_S, BURST_MAX);
}
