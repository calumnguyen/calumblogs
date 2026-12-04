interface RedisConfig {
  url: string;
  token: string;
}

function firstEnv(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return undefined;
}

export function redisConfig(): RedisConfig | null {
  const url = firstEnv("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL");
  const token = firstEnv("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function redisWithDevFallback(): RedisConfig | null {
  const config = redisConfig();
  if (!config && process.env.NODE_ENV === "production") throw new Error("Redis storage is unavailable");
  return config;
}

export async function redis(cfg: RedisConfig, command: (string | number)[]): Promise<unknown> {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (!res.ok || data.error) throw new Error(`Redis ${String(command[0])} failed (${String(res.status)})`);
  return data.result;
}
