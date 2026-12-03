import { QUOTE_LINES, type QuoteLine } from "@/lib/audience";
import { redis, redisConfig } from "@/lib/redis-store";

/** A rotating line, as the author room manages it. */
export interface ManagedQuote extends QuoteLine {
  id: string;
}

const KEY = "memento:quotes";
const state = globalThis as typeof globalThis & { mementoQuotes?: ManagedQuote[] };

export const MAX_QUOTES = 24;
export const MAX_QUOTE_TEXT = 240;
export const MAX_QUOTE_SOURCE = 120;

/** The lines the site shipped with, until the author edits the list. */
export const DEFAULT_QUOTES: ManagedQuote[] = QUOTE_LINES.map((q, i) => ({ ...q, id: `default-${String(i + 1)}` }));

export function hasQuoteStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== "production";
}

/** Keeps only well-formed lines, trimmed and within limits. */
export function cleanQuotes(raw: unknown): ManagedQuote[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: ManagedQuote[] = [];
  for (const item of raw as Partial<ManagedQuote>[]) {
    const id = typeof item.id === "string" ? item.id.trim().slice(0, 64) : "";
    const text = typeof item.text === "string" ? item.text.trim() : "";
    const source = typeof item.source === "string" ? item.source.trim() : "";
    const slug = typeof item.slug === "string" ? item.slug.trim() : "";
    if (!id || seen.has(id) || !text || text.length > MAX_QUOTE_TEXT) continue;
    if (!source || source.length > MAX_QUOTE_SOURCE || !/^[a-z0-9-]+$/.test(slug)) continue;
    seen.add(id);
    out.push({ id, text, source, slug });
    if (out.length >= MAX_QUOTES) break;
  }
  return out;
}

/** Never throws: a storage hiccup falls back to the default lines. */
export async function getQuotes(): Promise<ManagedQuote[]> {
  try {
    const config = redisConfig();
    if (config) {
      const raw = (await redis(config, ["GET", KEY])) as string | null;
      return raw ? cleanQuotes(JSON.parse(raw)) : DEFAULT_QUOTES;
    }
    return state.mementoQuotes ?? DEFAULT_QUOTES;
  } catch (error) {
    console.error("[quotes] Could not load quotes", error);
    return DEFAULT_QUOTES;
  }
}

export async function saveQuotes(quotes: ManagedQuote[]): Promise<ManagedQuote[]> {
  const value = cleanQuotes(quotes);
  const config = redisConfig();
  if (config) {
    await redis(config, ["SET", KEY, JSON.stringify(value)]);
  } else if (process.env.NODE_ENV !== "production") {
    state.mementoQuotes = value;
  } else {
    throw new Error("Quote storage is unavailable");
  }
  return value;
}
