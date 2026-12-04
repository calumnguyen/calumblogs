import { createHash } from "node:crypto";
import type { ReadingEntry, ReadingHistory } from "@/lib/reading-history";
import { redis, redisWithDevFallback } from "@/lib/redis-store";

const memory = new Map<string, ReadingHistory>();

function keyFor(email: string): string {
  return `memento:reading:${createHash("sha256").update(email).digest("hex")}`;
}

export async function listReading(email: string): Promise<ReadingHistory> {
  const config = redisWithDevFallback();
  if (!config) return memory.get(email) ?? {};
  const flat = ((await redis(config, ["HGETALL", keyFor(email)])) as string[] | null) ?? [];
  const entries: [string, ReadingHistory[string]][] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const slug = flat[i];
    const value = flat[i + 1];
    if (slug && value) entries.push([slug, JSON.parse(value) as ReadingHistory[string]]);
  }
  return Object.fromEntries(entries);
}

/** Delayed requests from other tabs or devices cannot undo later progress. */
export async function saveReading(email: string, slug: string, progress: number): Promise<ReadingEntry> {
  const config = redisWithDevFallback();
  const entry = { progress, updatedAt: Date.now() };
  if (config) {
    const saved = await redis(config, [
      "EVAL",
      `local previous = redis.call("HGET", KEYS[1], ARGV[1])
       if previous and cjson.decode(previous).progress >= tonumber(ARGV[2]) then return previous end
       redis.call("HSET", KEYS[1], ARGV[1], ARGV[3])
       return ARGV[3]`,
      1,
      keyFor(email),
      slug,
      progress,
      JSON.stringify(entry),
    ]);
    if (typeof saved !== "string") throw new Error("Reading history is unavailable");
    return JSON.parse(saved) as ReadingEntry;
  }
  const history = memory.get(email) ?? {};
  const previous = history[slug];
  if (previous && previous.progress >= progress) return previous;
  memory.set(email, { ...history, [slug]: entry });
  return entry;
}

export async function deleteReading(email: string): Promise<void> {
  const config = redisWithDevFallback();
  if (config) await redis(config, ["DEL", keyFor(email)]);
  else memory.delete(email);
}
