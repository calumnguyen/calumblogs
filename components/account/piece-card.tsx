import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CompassMossIcon, QuillLeafIcon, VerseSprigIcon } from '@/components/botanical/botanical-icons';
import { piecePath } from '@/lib/case-study-links';
import type { SharedPiece } from '@/lib/shared-piece';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

const KIND: Record<string, string> = { poem: 'Poem', note: 'Note', essay: 'Note', 'case-study': 'Case study', archive: 'Archive' };

function shortDate(date?: string): string | null {
  if (!date) return null;
  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/**
 * A piece shared into a conversation, shown as a card (the way a chat app
 * shows a shared song). Opens the piece.
 */
export function PieceCard({
  piece,
  caption,
  align = 'start',
  fill = false,
  onRemove,
}: {
  piece: SharedPiece;
  /** Small line above the card, e.g. "Ana wrote back about this piece". */
  caption?: string;
  align?: 'start' | 'end';
  /** Use the full width on phones (inside an already-indented column). */
  fill?: boolean;
  /** Shows a remove button (while composing). */
  onRemove?: () => void;
}): React.JSX.Element {
  const Icon = piece.kind === 'poem' ? VerseSprigIcon : piece.kind === 'case-study' ? CompassMossIcon : QuillLeafIcon;
  const meta = [KIND[piece.kind] ?? 'Piece', shortDate(piece.date) ?? piece.location].filter(Boolean).join(' · ');

  return (
    <div className={`flex w-full flex-col ${align === 'end' ? 'items-end' : 'items-start'}`}>
      {caption ? (
        <p className="mb-1.5 px-1 text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
          {caption}
        </p>
      ) : null}
      <div className={`relative w-full sm:max-w-sm ${fill ? '' : 'max-w-[85%]'}`}>
        <Link
          href={piecePath(piece.kind, piece.slug)}
          target={onRemove ? '_blank' : undefined}
          className="group flex items-center gap-3 rounded-2xl border p-2.5 pr-4 transition-colors hover:border-[var(--accent-rose)]"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent-rose) 40%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--accent-rose) 16%, var(--surface))',
          }}
        >
          <span
            className="flex size-14 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'color-mix(in srgb, var(--accent-rose) 30%, var(--bg))', color: 'var(--ink)' }}
            aria-hidden="true"
          >
            <Icon className="size-8" />
          </span>
          <span className="min-w-0 flex-1">
            <span
              className="block truncate text-[17px] leading-snug group-hover:text-[var(--accent-rose)]"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              {piece.title}
            </span>
            <span className="mt-0.5 block truncate text-[12.5px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
              {meta}
            </span>
          </span>
          <ArrowUpRight className="size-4 shrink-0 opacity-60" style={{ color: 'var(--ink-soft)' }} aria-hidden="true" />
          <span className="sr-only"> (open the piece)</span>
        </Link>
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="absolute -right-2 -top-2 inline-flex size-7 items-center justify-center rounded-full border text-[13px] transition-colors hover:text-[var(--ink)] cursor-pointer"
            style={{ ...ui, backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--muted)' }}
            aria-label={`Don’t attach “${piece.title}”`}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
}
