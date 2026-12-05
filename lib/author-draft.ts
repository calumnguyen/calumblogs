/**
 * Drafts in the author room, and how they turn into the MDX files that
 * contentlayer reads from `content/projects/<slug>.mdx`.
 * Pure helpers: safe on the server and in the browser.
 */

export type DraftKind = 'note' | 'poem' | 'essay' | 'archive' | 'case-study' | 'crush';
export type DraftLang = 'vi' | 'en' | 'bilingual';

export interface AuthorDraft {
  id: string;
  title: string;
  body: string;
  kind: DraftKind;
  lang: DraftLang;
  location: string;
  /** YYYY-MM-DD */
  date: string;
  align: 'left' | 'center';
  featured: boolean;
  /** false keeps the piece off the site (published: false). */
  visible: boolean;
  /** Empty = derived from the title. */
  slug: string;
  /** Empty = derived from the first line. */
  description: string;
  /** Set when this draft revises a piece already on the site. */
  editingSlug?: string;
  /**
   * Frontmatter the editor doesn't manage (excerpt, coverTone, audio…),
   * carried through untouched when a live piece is updated.
   */
  extra?: Record<string, string>;
  updatedAt: number;
}

/** A post on the site, as the author room lists it. */
export interface AuthorPost {
  slug: string;
  title: string;
  description: string;
  date?: string;
  kind: string;
  lang: string;
  location?: string;
  visible: boolean;
  featured: boolean;
  words: number;
  minutes: number;
}

export function todayIso(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function newDraftId(): string {
  return `d_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function emptyDraft(): AuthorDraft {
  return {
    id: newDraftId(),
    title: '',
    body: '',
    kind: 'note',
    lang: 'en',
    location: '',
    date: todayIso(),
    align: 'left',
    featured: false,
    visible: true,
    slug: '',
    description: '',
    updatedAt: Date.now(),
  };
}

/** "Một đoạn chưa kịp đặt tên" → "mot-doan-chua-kip-dat-ten" */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Light cleanup while typing: keeps a trailing dash so "my-" can become "my-poem". */
export function cleanSlugInput(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, 80);
}

export function draftSlug(d: AuthorDraft): string {
  return (
    d.editingSlug ?? (d.slug.replace(/-+$/, '') || slugify(d.title) || 'untitled')
  );
}

/** The toolbar's tags (<u>, <mark>, <Big>, <Center>, <Space />…), which a plain-text description shouldn't show. */
const FORMAT_TAG = /<\/?(?:u|mark|Big|Small|Center|Right)>|<Space\s*\/>/g;

export function firstLine(body: string): string {
  return (
    body
      .split('\n')
      .map((l) => l.replace(FORMAT_TAG, '').trim())
      .find((l) => l.length > 0) ?? ''
  );
}

export function draftDescription(d: AuthorDraft): string {
  const text = d.description.trim() || firstLine(d.body);
  return text.length > 140 ? `${text.slice(0, 137).trimEnd()}…` : text;
}

export function countWords(text: string): number {
  return text.replace(FORMAT_TAG, ' ').trim().split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.ceil(words / 180));
}

/** YAML double-quoted scalars accept JSON string escapes. */
const q = (value: string): string => JSON.stringify(value);

export function buildMdx(d: AuthorDraft): string {
  const lines = [
    '---',
    `title: ${q(d.title.trim() || 'Untitled')}`,
    `description: ${q(draftDescription(d))}`,
  ];
  // Some older pieces are undated; editing them shouldn't invent a date.
  if (d.date) lines.push(`date: '${d.date}'`);
  lines.push(`kind: ${d.kind}`, `lang: ${d.lang}`);
  if (d.location.trim()) lines.push(`location: ${q(d.location.trim())}`);
  // Left is the default; only centered poems need saying.
  if (d.kind === 'poem' && d.align === 'center') lines.push('align: center');
  if (d.featured) lines.push('featured: true');
  for (const [key, value] of Object.entries(d.extra ?? {})) {
    if (/^[a-zA-Z]+$/.test(key) && value) lines.push(`${key}: ${q(value)}`);
  }
  lines.push(`published: ${d.visible ? 'true' : 'false'}`, '---', '', d.body.trim(), '');
  return lines.join('\n');
}

/** What the author has typed, in a shape that can be stored or compared. */
export function isBlank(d: AuthorDraft): boolean {
  return !d.title.trim() && !d.body.trim();
}

export function relativeTime(ts: number, now = Date.now()): string {
  const s = Math.round((now - ts) / 1000);
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${String(m)} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${String(h)} h ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${String(days)} d ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
