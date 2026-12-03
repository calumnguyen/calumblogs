import { getPieceSettings, orderPieces, projectsWithSettings, type PieceSettings } from "@/lib/piece-settings";
import { isLiterary, toWritingSummary, type WritingSummary } from "@/lib/writings";
import type { QuoteLine } from "@/lib/audience";
import { getQuotes } from "@/lib/quote-store";
import type { SharedPiece } from "@/lib/shared-piece";

/** Every piece the public can see, in site order (quick switches applied). */
export async function siteWritings(settings?: PieceSettings): Promise<WritingSummary[]> {
  const s = settings ?? (await getPieceSettings());
  return orderPieces(
    projectsWithSettings(s)
      .filter((p) => p.published !== false)
      .map(toWritingSummary),
    s,
  );
}

/** Notes and poems for the reading lists (case studies live on /work). */
export async function siteLiterary(settings?: PieceSettings): Promise<WritingSummary[]> {
  return (await siteWritings(settings)).filter((w) => isLiterary(w.kind));
}

/** The rotating lines, minus any whose piece is hidden or gone. */
export async function siteQuotes(settings?: PieceSettings): Promise<QuoteLine[]> {
  const [quotes, visible] = await Promise.all([getQuotes(), siteLiterary(settings)]);
  const live = new Set(visible.map((w) => w.slug));
  return quotes.filter((q) => live.has(q.slug)).map(({ text, source, slug }) => ({ text, source, slug }));
}

/** A visible piece as a card to attach to a message, or undefined. */
export async function findSharedPiece(slug: unknown): Promise<SharedPiece | undefined> {
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) return undefined;
  const piece = (await siteWritings()).find((w) => w.slug === slug);
  return piece
    ? { slug: piece.slug, title: piece.title, kind: piece.kind, date: piece.date, location: piece.location }
    : undefined;
}
