import { isAuthorEmail } from "@/lib/admin-auth";
import { getCrushSettings, hasCrushStorage, type CrushSettings } from "@/lib/crush-store";
import { takeRateLimit } from "@/lib/rate-limit";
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

/* Guessing is slow on purpose: a few tries per IP, then a pause. */
const WINDOW_S = 15 * 60;
const MAX_TRIES = 5;

/** Counts one try; returns seconds to wait if the limit is reached, else 0. */
export function takeCrushTry(ip: string): Promise<number> {
  return takeRateLimit(`memento:crush:tries:${ip}`, WINDOW_S, MAX_TRIES);
}
