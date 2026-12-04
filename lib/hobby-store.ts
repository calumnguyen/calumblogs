import { redis, redisConfig } from '@/lib/redis-store';
import { hobbyGroup, hobbySortKey, type HobbyEntry } from '@/lib/hobbies';

const key = 'memento:hobbies';
const state = globalThis as typeof globalThis & { mementoHobbies?: Map<string, HobbyEntry> };

export function hasHobbyStorage(): boolean {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== 'production';
}

/** Every entry, in display order (each group keeps its own order). */
export async function hobbyEntries(): Promise<HobbyEntry[]> {
  const config = redisConfig();
  const entries = config
    ? ((await redis(config, ['HVALS', key]) as string[] | null) ?? []).map((value) => JSON.parse(value) as HobbyEntry)
    : [...(state.mementoHobbies?.values() ?? [])];
  return entries.sort((first, second) => hobbySortKey(first) - hobbySortKey(second));
}

export async function getHobbyEntry(id: string): Promise<HobbyEntry | null> {
  const config = redisConfig();
  if (config) {
    const raw = (await redis(config, ['HGET', key, id])) as string | null;
    return raw ? (JSON.parse(raw) as HobbyEntry) : null;
  }
  return state.mementoHobbies?.get(id) ?? null;
}

/** Adds or replaces an entry. */
export async function saveHobbyEntry(entry: HobbyEntry): Promise<void> {
  const config = redisConfig();
  if (config) {
    await redis(config, ['HSET', key, entry.id, JSON.stringify(entry)]);
  } else if (process.env.NODE_ENV !== 'production') {
    (state.mementoHobbies ??= new Map()).set(entry.id, entry);
  } else {
    throw new Error('Hobby storage is unavailable');
  }
}

export const addHobbyEntry = saveHobbyEntry;

export async function deleteHobbyEntry(id: string): Promise<boolean> {
  const config = redisConfig();
  if (config) return Number(await redis(config, ['HDEL', key, id])) > 0;
  return state.mementoHobbies?.delete(id) ?? false;
}

/** Order for a new entry: the top of its group. */
export async function topOrder(entry: Pick<HobbyEntry, 'kind'>): Promise<number> {
  const group = hobbyGroup(entry.kind);
  const keys = (await hobbyEntries()).filter((e) => hobbyGroup(e.kind) === group).map(hobbySortKey);
  return keys.length > 0 ? Math.min(...keys) - 1 : 0;
}

/**
 * Swaps an entry with its neighbour in the same group. Every entry in the
 * group gets an explicit order so later moves stay predictable.
 */
export async function moveHobbyEntry(id: string, direction: 'up' | 'down'): Promise<boolean> {
  const all = await hobbyEntries();
  const target = all.find((e) => e.id === id);
  if (!target) return false;
  const group = all.filter((e) => hobbyGroup(e.kind) === hobbyGroup(target.kind));
  const index = group.findIndex((e) => e.id === id);
  const swapWith = direction === 'up' ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= group.length) return false;
  const next = [...group];
  const [moved] = next.splice(index, 1);
  if (!moved) return false;
  next.splice(swapWith, 0, moved);
  await Promise.all(
    next.flatMap((e, i) => (e.order === i ? [] : [saveHobbyEntry({ ...e, order: i })])),
  );
  return true;
}
