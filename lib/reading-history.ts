export interface ReadingEntry {
  progress: number;
  updatedAt: number;
}

export type ReadingHistory = Record<string, ReadingEntry>;

/** Crush letters live outside the site's writings, so their progress is kept under its own prefix. */
export const CRUSH_READING_PREFIX = "crush:";

export function crushReadingKey(slug: string): string {
  return `${CRUSH_READING_PREFIX}${slug}`;
}
