/**
 * Quick switches for pieces, kept outside the MDX files so they take effect
 * at once (no commit, no redeploy): featured, hidden, and a manual order.
 * Anything not set here falls back to the piece's frontmatter.
 */
export interface PieceSettings {
  featured: Record<string, boolean>;
  hidden: Record<string, boolean>;
  /** Slugs in the author's chosen order. Pieces not listed go first, newest first. */
  order: string[];
}

const time = (date?: string): number => (date ? new Date(date).getTime() : 0);

/**
 * Site order: featured first, then pieces not yet placed by hand (newest
 * first), then the author's manual order.
 */
export function orderPieces<T extends { slug: string; title: string; date?: string; featured?: boolean }>(
  items: T[],
  s: PieceSettings,
): T[] {
  const position = new Map(s.order.map((slug, i) => [slug, i]));
  return [...items].sort((a, b) => {
    const fa = a.featured ? 0 : 1;
    const fb = b.featured ? 0 : 1;
    if (fa !== fb) return fa - fb;
    const pa = position.get(a.slug);
    const pb = position.get(b.slug);
    if (pa === undefined && pb !== undefined) return -1;
    if (pa !== undefined && pb === undefined) return 1;
    if (pa !== undefined && pb !== undefined && pa !== pb) return pa - pb;
    return time(b.date) - time(a.date) || a.title.localeCompare(b.title);
  });
}
