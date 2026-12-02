import { redis, redisConfig } from '@/lib/redis-store';
import type { HobbyEntry } from '@/lib/hobbies';

const key = 'memento:hobbies';
const state = globalThis as typeof globalThis & { mementoHobbies?: Map<string, HobbyEntry> };

export function hasHobbyStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== 'production';
}

export async function hobbyEntries(): Promise<HobbyEntry[]> {
  const config = redisConfig();
  const entries = config
    ? ((await redis(config, ['HVALS', key]) as string[] | null) ?? []).map((value) => JSON.parse(value) as HobbyEntry)
    : [...(state.mementoHobbies?.values() ?? [])];
  return entries.sort((first, second) => second.createdAt - first.createdAt);
}

export async function addHobbyEntry(entry: HobbyEntry): Promise<void> {
  const config = redisConfig();
  if (config) {
    await redis(config, ['HSET', key, entry.id, JSON.stringify(entry)]);
  } else if (process.env.NODE_ENV !== 'production') {
    (state.mementoHobbies ??= new Map()).set(entry.id, entry);
  } else {
    throw new Error('Hobby storage is unavailable');
  }
}
