import { redis, redisWithDevFallback } from "@/lib/redis-store";

const increment = `
local count = redis.call("INCR", KEYS[1])
local ttl = redis.call("TTL", KEYS[1])
if ttl < 0 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
if count > tonumber(ARGV[2]) then return math.max(ttl, 1) end
return 0
`;

const counters = new Map<string, { count: number; until: number }>();

/** Counts one request and returns the remaining wait in seconds when limited. */
export async function takeRateLimit(key: string, windowSeconds: number, max: number): Promise<number> {
  const config = redisWithDevFallback();
  if (config) return Number(await redis(config, ["EVAL", increment, 1, key, windowSeconds, max]));

  const now = Date.now();
  const entry = counters.get(key);
  if (!entry || entry.until <= now) {
    for (const [expiredKey, counter] of counters) {
      if (counter.until <= now) counters.delete(expiredKey);
    }
    counters.set(key, { count: 1, until: now + windowSeconds * 1000 });
    return 0;
  }
  entry.count += 1;
  return entry.count > max ? Math.ceil((entry.until - now) / 1000) : 0;
}
