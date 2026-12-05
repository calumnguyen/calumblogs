import { allProjects, type Project } from "contentlayer/generated";
import { redis, redisConfig, redisWithDevFallback } from "@/lib/redis-store";

import type { PieceSettings } from "@/lib/piece-order";

export type { PieceSettings };

const KEY = "memento:piece-settings";
const state = globalThis as typeof globalThis & { mementoPieceSettings?: PieceSettings };

export const EMPTY_SETTINGS: PieceSettings = { featured: {}, hidden: {}, order: [] };

export function hasPieceStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== "production";
}

function clean(raw: unknown): PieceSettings {
  const value = (raw ?? {}) as Partial<PieceSettings>;
  const flags = (input: unknown): Record<string, boolean> =>
    Object.fromEntries(
      Object.entries((input ?? {}) as Record<string, unknown>).filter(
        (entry): entry is [string, boolean] => typeof entry[1] === "boolean",
      ),
    );
  return {
    featured: flags(value.featured),
    hidden: flags(value.hidden),
    order: Array.isArray(value.order) ? value.order.filter((s): s is string => typeof s === "string") : [],
  };
}

/** Reads current visibility switches for routes that must fail closed. */
export async function readPieceSettings(): Promise<PieceSettings> {
  const config = redisWithDevFallback();
  if (config) {
    const raw = (await redis(config, ["GET", KEY])) as string | null;
    return raw ? clean(JSON.parse(raw)) : EMPTY_SETTINGS;
  }
  return state.mementoPieceSettings ?? EMPTY_SETTINGS;
}

/** Public lists can fall back to frontmatter when storage is unavailable. */
export async function getPieceSettings(): Promise<PieceSettings> {
  if (!hasPieceStorage()) return EMPTY_SETTINGS;
  try {
    return await readPieceSettings();
  } catch (error) {
    console.error("[pieces] Could not load piece settings", error);
    return EMPTY_SETTINGS;
  }
}

export async function savePieceSettings(settings: PieceSettings): Promise<void> {
  const value = clean(settings);
  const config = redisConfig();
  if (config) {
    await redis(config, ["SET", KEY, JSON.stringify(value)]);
  } else if (process.env.NODE_ENV !== "production") {
    state.mementoPieceSettings = value;
  } else {
    throw new Error("Piece storage is unavailable");
  }
}

/** A deleted piece leaves no switches behind, so a new piece with its name starts clean. */
export async function forgetPieceSwitches(slug: string): Promise<void> {
  if (!hasPieceStorage()) return;
  try {
    const current = await readPieceSettings();
    if (!(slug in current.featured) && !(slug in current.hidden) && !current.order.includes(slug)) return;
    const { [slug]: _featured, ...featured } = current.featured;
    const { [slug]: _hidden, ...hidden } = current.hidden;
    await savePieceSettings({ featured, hidden, order: current.order.filter((s) => s !== slug) });
  } catch (error) {
    console.error("[pieces] Could not clear switches for a deleted piece", error);
  }
}

export function isVisible(p: Pick<Project, "slug" | "published">, s: PieceSettings): boolean {
  const hidden = s.hidden[p.slug];
  return hidden === undefined ? p.published !== false : !hidden;
}

export function isFeatured(p: Pick<Project, "slug" | "featured">, s: PieceSettings): boolean {
  return s.featured[p.slug] ?? Boolean(p.featured);
}

/** Every piece with the quick switches applied to `published` and `featured`. */
export function projectsWithSettings(s: PieceSettings): Project[] {
  return allProjects.map((p) => ({ ...p, published: isVisible(p, s), featured: isFeatured(p, s) }));
}

export { orderPieces } from "@/lib/piece-order";
