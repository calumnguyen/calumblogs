import type { Project } from 'contentlayer/generated';

export type WritingKind = 'poem' | 'note' | 'essay' | 'archive' | 'case-study';
export type WritingLang = 'vi' | 'en' | 'bilingual';

export interface WritingSummary {
  slug: string;
  title: string;
  description: string;
  date?: string;
  kind: WritingKind;
  lang: WritingLang;
  location?: string;
  excerpt?: string;
  align?: 'left' | 'center';
  series?: string;
  audio?: string;
  featured: boolean;
  coverTone?: 'dusk' | 'sage' | 'rose' | 'ocean';
  readingMinutes: number;
}

function normalizeKind(raw?: string): WritingKind {
  if (
    raw === 'poem' ||
    raw === 'note' ||
    raw === 'essay' ||
    raw === 'archive' ||
    raw === 'case-study'
  ) {
    return raw;
  }
  return 'note';
}

function normalizeLang(raw?: string): WritingLang {
  if (raw === 'vi' || raw === 'en' || raw === 'bilingual') {
    return raw;
  }
  return 'en';
}

function normalizeCoverTone(
  raw?: string,
): 'dusk' | 'sage' | 'rose' | 'ocean' | undefined {
  if (raw === 'dusk' || raw === 'sage' || raw === 'rose' || raw === 'ocean') {
    return raw;
  }
  return undefined;
}

export function estimateReadingMinutes(rawText: string): number {
  const words = rawText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function toWritingSummary(doc: Project): WritingSummary {
  return {
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    date: doc.date,
    kind: normalizeKind(doc.kind),
    lang: normalizeLang(doc.lang),
    location: doc.location,
    excerpt: doc.excerpt,
    align: doc.align === 'center' ? 'center' : 'left',
    series: doc.series,
    audio: doc.audio,
    featured: Boolean(doc.featured),
    coverTone: normalizeCoverTone(doc.coverTone),
    readingMinutes: estimateReadingMinutes(doc.body.raw),
  };
}

export function sortWritings(items: WritingSummary[]): WritingSummary[] {
  return [...items].sort((a, b) => {
    const timeA = a.date ? new Date(a.date).getTime() : 0;
    const timeB = b.date ? new Date(b.date).getTime() : 0;
    if (timeB !== timeA) {
      return timeB - timeA;
    }
    return a.title.localeCompare(b.title);
  });
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return 'Undated';
  const d = new Date(dateStr);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

export function formatLangLabel(lang: WritingLang): string {
  if (lang === 'vi') return 'Tiếng Việt';
  if (lang === 'bilingual') return 'Song ngữ · EN/VI';
  return 'English';
}

export function toRomanNumeral(num: number): string {
  const numerals: [number, string][] = [
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let n = num;
  let result = '';
  for (const [value, symbol] of numerals) {
    while (n >= value) {
      result += symbol;
      n -= value;
    }
  }
  return result || 'i';
}

export function shortLang(lang: WritingLang): string {
  if (lang === 'vi') return 'VI';
  if (lang === 'bilingual') return 'VI · EN';
  return 'EN';
}

export function formatIndexNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function kindLabel(kind: WritingKind): string {
  if (kind === 'poem') return 'Poem';
  if (kind === 'archive') return 'Archive';
  if (kind === 'case-study') return 'Case study';
  return 'Note';
}

/**
 * The reading room holds the literary side only. Case studies live with the
 * professional pages (/work/case-studies); the old technical archive sits on
 * /about.
 */
export function isLiterary(kind: WritingKind): boolean {
  return kind === 'poem' || kind === 'note' || kind === 'essay';
}

/** The most recently dated piece, whatever order the list is in. */
export function latestByDate<T extends { date?: string }>(items: T[]): T | undefined {
  let best: T | undefined;
  let bestTime = -Infinity;
  for (const item of items) {
    const t = item.date ? new Date(item.date).getTime() : 0;
    if (t > bestTime) {
      best = item;
      bestTime = t;
    }
  }
  return best;
}
