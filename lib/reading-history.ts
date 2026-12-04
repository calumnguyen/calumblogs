export interface ReadingEntry {
  progress: number;
  updatedAt: number;
}

export type ReadingHistory = Record<string, ReadingEntry>;
