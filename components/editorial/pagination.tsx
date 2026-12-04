'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export type WritingFilter = 'all' | 'note' | 'poem';

const FILTERS: WritingFilter[] = ['all', 'note', 'poem'];

/**
 * The writing list's filter and page, kept in the URL (?type=…&page=N) so a
 * refresh, a shared link, or Back from a piece lands in the same place.
 */
export function useWritingListState(): {
  filter: WritingFilter;
  page: number;
  pickFilter: (next: WritingFilter) => void;
  setPage: (next: number) => void;
} {
  const [filter, setFilter] = useState<WritingFilter>('all');
  const [page, setPageState] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const n = Number(params.get('page'));
    /* eslint-disable react-hooks/set-state-in-effect */
    if (FILTERS.includes(type as WritingFilter)) setFilter(type as WritingFilter);
    if (Number.isInteger(n) && n > 1) setPageState(n);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const syncUrl = (nextFilter: WritingFilter, nextPage: number): void => {
    const params = new URLSearchParams(window.location.search);
    params.delete('type');
    params.delete('page');
    if (nextFilter !== 'all') params.set('type', nextFilter);
    if (nextPage > 1) params.set('page', String(nextPage));
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
  };

  return {
    filter,
    page,
    pickFilter: (next) => {
      setFilter(next);
      setPageState(1);
      syncUrl(next, 1);
    },
    setPage: (next) => {
      setPageState(next);
      syncUrl(filter, next);
    },
  };
}

/**
 * Which slice of the list a page shows. The first page may hold a different
 * number of items than the rest (e.g. a featured piece plus a grid).
 */
export function pageSlice(
  total: number,
  page: number,
  size: number,
  firstSize = size,
): { pages: number; current: number; start: number; end: number } {
  const pages = total <= firstSize ? 1 : 1 + Math.ceil((total - firstSize) / size);
  const current = Math.min(Math.max(1, page), pages);
  const start = current === 1 ? 0 : firstSize + (current - 2) * size;
  const end = current === 1 ? firstSize : start + size;
  return { pages, current, start, end: Math.min(end, total) };
}

/** Page numbers to show: all of them when few, else 1 … around … last. */
function pageWindow(current: number, pages: number): (number | null)[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(current - 1, pages - 3));
  const to = Math.min(pages - 1, Math.max(current + 1, 4));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [1, ...(from > 2 ? [null] : []), ...middle, ...(to < pages - 1 ? [null] : []), pages];
}

const stepClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-sm font-medium transition-colors hover:text-[var(--accent-rose)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer';

/** Newer · 1 2 3 · Older. Renders nothing when everything fits on one page. */
export function Pagination({
  current,
  pages,
  onChange,
  label = 'Writing pages',
  className = '',
}: {
  current: number;
  pages: number;
  onChange: (page: number) => void;
  label?: string;
  className?: string;
}): React.JSX.Element | null {
  if (pages <= 1) return null;
  const go = (n: number): void => {
    onChange(Math.min(Math.max(1, n), pages));
  };

  return (
    <nav
      className={`flex items-center justify-between gap-2 border-t pt-6 ${className}`}
      style={{ borderColor: 'var(--border)', fontFamily: 'var(--font-ui)' }}
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => {
          go(current - 1);
        }}
        disabled={current === 1}
        className={stepClass}
        style={{ color: 'var(--ink)' }}
        aria-label="Newer pieces"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline" aria-hidden="true">
          Newer
        </span>
      </button>

      <ol className="flex items-center gap-1">
        {pageWindow(current, pages).map((n, i) => {
          if (n === null) {
            return (
              <li
                key={`gap-${String(i)}`}
                className="w-6 text-center text-sm"
                style={{ color: 'var(--muted)' }}
                aria-hidden="true"
              >
                …
              </li>
            );
          }
          const active = n === current;
          return (
            <li key={n}>
              <button
                type="button"
                onClick={() => {
                  go(n);
                }}
                className="flex size-11 items-center justify-center rounded-full text-sm tabular-nums transition-colors hover:text-[var(--ink)] cursor-pointer"
                style={{
                  color: active ? 'var(--ink)' : 'var(--muted)',
                  backgroundColor: active
                    ? 'color-mix(in srgb, var(--ink) 9%, transparent)'
                    : undefined,
                  fontWeight: active ? 600 : 400,
                }}
                aria-label={`Page ${String(n)}`}
                aria-current={active ? 'page' : undefined}
              >
                {n}
              </button>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={() => {
          go(current + 1);
        }}
        disabled={current === pages}
        className={stepClass}
        style={{ color: 'var(--ink)' }}
        aria-label="Older pieces"
      >
        <span className="hidden sm:inline" aria-hidden="true">
          Older
        </span>
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
