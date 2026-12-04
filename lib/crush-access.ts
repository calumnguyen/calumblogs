import { isAuthorEmail } from "@/lib/admin-auth";
import { getCrushSettings, type CrushSettings } from "@/lib/crush-store";
import { redis, redisConfig } from "@/lib/redis-store";
import { getVisitorEmail } from "@/lib/visitor-auth";

/** Calum's own address always gets in, whatever AUTHOR_EMAIL is set to. */
const CALUM = "calumengee@gmail.com";

export type CrushViewer = { kind: "crush"; name: string } | { kind: "author" } | null;

/** Who may read the crush corner: the crush, or Calum. */
export function crushViewerFor(email: string | null, settings: CrushSettings): CrushViewer {
  if (!email) return null;
  const e = email.trim().toLowerCase();
  if (settings.email && e === settings.email) return { kind: "crush", name: settings.name };
  if (e === CALUM || isAuthorEmail(e)) return { kind: "author" };
  return null;
}

export async function currentCrushViewer(): Promise<CrushViewer> {
  const [email, settings] = await Promise.all([getVisitorEmail(), getCrushSettings()]);
  return crushViewerFor(email, settings);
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

/* Guessing is slow on purpose: a few tries per IP, then a pause. */
const WINDOW_S = 15 * 60;
const MAX_TRIES = 5;
const tries = new Map<string, { count: number; until: number }>();

/** Counts one try; returns seconds to wait if the limit is reached, else 0. */
export async function takeCrushTry(ip: string): Promise<number> {
  const key = `memento:crush:tries:${ip}`;
  const config = redisConfig();
  if (config) {
    try {
      const count = Number(await redis(config, ["INCR", key]));
      if (count === 1) await redis(config, ["EXPIRE", key, WINDOW_S]);
      if (count > MAX_TRIES) return Math.max(Number(await redis(config, ["TTL", key])), 1);
      return 0;
    } catch (error) {
      console.error("[crush] Rate limit store failed", error);
    }
  }
  const now = Date.now();
  const entry = tries.get(ip);
  if (!entry || entry.until < now) {
    tries.set(ip, { count: 1, until: now + WINDOW_S * 1000 });
    return 0;
  }
  entry.count += 1;
  return entry.count > MAX_TRIES ? Math.ceil((entry.until - now) / 1000) : 0;
}

export async function clearCrushTries(ip: string): Promise<void> {
  tries.delete(ip);
  const config = redisConfig();
  if (config) await redis(config, ["DEL", `memento:crush:tries:${ip}`]).catch(() => undefined);
}
