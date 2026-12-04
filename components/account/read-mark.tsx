import React from 'react';
import { Check } from 'lucide-react';
import type { ReadingEntry } from '@/lib/reading-history';

/** For a piece in a list: a tick once it's read, or a small bar showing how far in. Nothing if never opened. */
export function ReadMark({
  entry,
  className = '',
  accent = 'var(--accent-rose)',
}: {
  entry: ReadingEntry | undefined;
  className?: string;
  accent?: string;
}): React.JSX.Element | null {
  if (!entry) return null;
  if (entry.progress >= 100) {
    return (
      <span className={`inline-flex items-center gap-1 font-medium ${className}`} style={{ color: accent }}>
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        Read
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} style={{ color: 'var(--ink-soft)' }}>
      <span
        className="relative h-[3px] w-12 overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--border-strong)' }}
        aria-hidden="true"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${String(entry.progress)}%`, backgroundColor: accent }}
        />
      </span>
      {entry.progress}% read
    </span>
  );
}
