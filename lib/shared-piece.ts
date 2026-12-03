/**
 * A piece attached to a message, like a song shared into a chat. The title
 * and kind are copied when the message is sent, so the card still reads
 * right if the piece is renamed or hidden later.
 */
export interface SharedPiece {
  slug: string;
  title: string;
  kind: string;
  date?: string;
  /** Place and year line ("California, 2023"), for undated pieces. */
  location?: string;
}

/** Keeps a stored snapshot only if it's well formed. */
export function cleanSharedPiece(raw: unknown): SharedPiece | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const p = raw as Partial<SharedPiece>;
  if (typeof p.slug !== 'string' || !/^[a-z0-9-]+$/.test(p.slug)) return undefined;
  if (typeof p.title !== 'string' || !p.title.trim()) return undefined;
  return {
    slug: p.slug,
    title: p.title.slice(0, 200),
    kind: typeof p.kind === 'string' ? p.kind : 'note',
    date: typeof p.date === 'string' ? p.date : undefined,
    location: typeof p.location === 'string' ? p.location.slice(0, 120) : undefined,
  };
}
