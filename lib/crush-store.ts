import { redis, redisConfig } from "@/lib/redis-store";

/*
 * The crush corner: who it's for (set by the author), the three answers that
 * let them in, and the pieces written for them. Kept in Redis, never in the
 * repo, since the repo is public and these are for one person only.
 */

export interface CrushSettings {
  /** Their email: the sign-in key goes here, and only here. */
  email: string;
  /** Shown to them once they're in, and filled into their account. */
  name: string;
  /** Birth month, 1–12. */
  month: number;
  /** "City, ST", as the city search lists it. */
  city: string;
}

/** A piece written for the crush, edited in the same editor as the rest. */
export interface CrushPiece {
  slug: string;
  title: string;
  body: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  location: string;
  lang: "vi" | "en" | "bilingual";
  align: "left" | "center";
  featured: boolean;
  visible: boolean;
  createdAt: number;
  updatedAt: number;
}

export const DEFAULT_CRUSH: CrushSettings = { email: "", name: "", month: 8, city: "Compton, CA" };

const SETTINGS_KEY = "memento:crush:settings";
const PIECES_KEY = "memento:crush:pieces";
const MAX_BODY = 100_000;

const state = globalThis as typeof globalThis & {
  mementoCrush?: CrushSettings;
  mementoCrushPieces?: Map<string, CrushPiece>;
};

export function hasCrushStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== "production";
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanCrushSettings(raw: unknown): CrushSettings | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Record<keyof CrushSettings, unknown>>;
  const email = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  const name = typeof r.name === "string" ? r.name.trim().slice(0, 60) : "";
  const month = typeof r.month === "number" ? Math.round(r.month) : NaN;
  const city = typeof r.city === "string" ? r.city.trim().slice(0, 80) : "";
  if (email && (!EMAIL.test(email) || email.length > 200)) return null;
  if (!(month >= 1 && month <= 12) || !city) return null;
  return { email, name, month, city };
}

export async function getCrushSettings(): Promise<CrushSettings> {
  try {
    const config = redisConfig();
    if (config) {
      const raw = (await redis(config, ["GET", SETTINGS_KEY])) as string | null;
      return (raw ? cleanCrushSettings(JSON.parse(raw)) : null) ?? DEFAULT_CRUSH;
    }
    return state.mementoCrush ?? DEFAULT_CRUSH;
  } catch (error) {
    console.error("[crush] Could not load settings", error);
    return DEFAULT_CRUSH;
  }
}

export async function saveCrushSettings(settings: CrushSettings): Promise<void> {
  const config = redisConfig();
  if (config) {
    await redis(config, ["SET", SETTINGS_KEY, JSON.stringify(settings)]);
  } else if (process.env.NODE_ENV !== "production") {
    state.mementoCrush = settings;
  } else {
    throw new Error("Crush storage is unavailable");
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function cleanCrushPiece(raw: unknown, now = Date.now()): CrushPiece | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Record<keyof CrushPiece, unknown>>;
  const str = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const slug = str(r.slug, 80);
  const title = str(r.title, 200);
  const body = typeof r.body === "string" ? r.body.replace(/\r\n?/g, "\n").trimEnd() : "";
  if (!SLUG.test(slug) || !title || !body.trim() || body.length > MAX_BODY) return null;
  const date = str(r.date, 10);
  return {
    slug,
    title,
    body,
    description: str(r.description, 300),
    date: DATE.test(date) ? date : new Date(now).toISOString().slice(0, 10),
    location: str(r.location, 80),
    lang: r.lang === "vi" || r.lang === "bilingual" ? r.lang : "en",
    align: r.align === "center" ? "center" : "left",
    featured: r.featured === true,
    visible: r.visible !== false,
    createdAt: typeof r.createdAt === "number" ? r.createdAt : now,
    updatedAt: now,
  };
}

function memoryPieces(): Map<string, CrushPiece> {
  state.mementoCrushPieces ??= new Map();
  return state.mementoCrushPieces;
}

/** Every crush piece, newest first. Never throws. */
export async function listCrushPieces(): Promise<CrushPiece[]> {
  try {
    const config = redisConfig();
    let list: CrushPiece[];
    if (config) {
      const flat = ((await redis(config, ["HGETALL", PIECES_KEY])) as string[] | null) ?? [];
      list = [];
      for (let i = 1; i < flat.length; i += 2) {
        try {
          list.push(JSON.parse(flat[i] ?? "") as CrushPiece);
        } catch {
          // skip a damaged entry
        }
      }
    } else {
      list = [...memoryPieces().values()];
    }
    return list.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  } catch (error) {
    console.error("[crush] Could not list pieces", error);
    return [];
  }
}

export async function getCrushPiece(slug: string): Promise<CrushPiece | null> {
  if (!SLUG.test(slug)) return null;
  try {
    const config = redisConfig();
    if (config) {
      const raw = (await redis(config, ["HGET", PIECES_KEY, slug])) as string | null;
      return raw ? (JSON.parse(raw) as CrushPiece) : null;
    }
    return memoryPieces().get(slug) ?? null;
  } catch (error) {
    console.error("[crush] Could not load piece", error);
    return null;
  }
}

export async function saveCrushPiece(piece: CrushPiece): Promise<void> {
  const config = redisConfig();
  if (config) {
    await redis(config, ["HSET", PIECES_KEY, piece.slug, JSON.stringify(piece)]);
  } else if (process.env.NODE_ENV !== "production") {
    memoryPieces().set(piece.slug, piece);
  } else {
    throw new Error("Crush storage is unavailable");
  }
}

export async function deleteCrushPiece(slug: string): Promise<boolean> {
  const config = redisConfig();
  if (config) return Number(await redis(config, ["HDEL", PIECES_KEY, slug])) > 0;
  return memoryPieces().delete(slug);
}
