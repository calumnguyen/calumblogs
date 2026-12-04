'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { langOf } from '@/lib/lang';
import { useAccount } from './account-provider';
import { ReadMark } from './read-mark';
import { useReadingHistory } from './reading-history-provider';
import { SignedOutNotice, quietBtn, ui } from './account-portal';

const PAGE_SIZE = 10;

function savedOn(ts: number): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(ts));
}

/** Saved pieces, newest first, ten to a page. */
export function SavedList(): React.JSX.Element {
  const { email, saved, toggleSave } = useAccount();
  const { history } = useReadingHistory();
  const [page, setPage] = useState(1);

  // Start from ?page=N so a refresh or shared link lands on the same page.
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get('page'));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Number.isInteger(n) && n > 1) setPage(n);
  }, []);

  const sorted = useMemo(() => [...saved].sort((a, b) => b.savedAt - a.savedAt), [saved]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const go = (n: number): void => {
    const next = Math.min(Math.max(1, n), pages);
    setPage(next);
    const url = next === 1 ? '/saved' : `/saved?page=${String(next)}`;
    window.history.replaceState(window.history.state, '', url);
    window.scrollTo({ top: 0 });
  };

  if (email === undefined) return <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-14" />;
  if (!email) return <SignedOutNotice title="Favorites" text="Sign in to keep your favorite pieces here." />;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
      <div className="flex items-baseline justify-between gap-4">
        <h1
          className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          Favorites
        </h1>
        <span className="text-[14px] tabular-nums" style={{ ...ui, color: 'var(--muted)' }}>
          {sorted.length}
        </span>
      </div>

      {sorted.length === 0 ? (
        <div
          className="mt-8 flex items-center gap-3 rounded-xl border border-dashed px-4 py-5"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <Bookmark className="size-4 shrink-0" style={{ color: 'var(--muted)' }} aria-hidden="true" />
          <p className="flex-1 text-[14px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
            Tap the bookmark on any piece to keep it here.
          </p>
          <Link
            href="/blogs"
            className="py-2 text-[13px] underline underline-offset-4"
            style={{ ...ui, color: 'var(--ink)' }}
          >
            Browse
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-6 divide-y border-y" style={{ borderColor: 'var(--border)' }}>
            {shown.map((p) => (
              <li key={p.slug} className="flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
                <Link href={`/blogs/${p.slug}`} className="group min-w-0 flex-1 py-3.5">
                  <span
                    className="block text-[17px] leading-snug transition-colors group-hover:text-[var(--accent-rose)]"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    lang={langOf(p.title)}
                  >
                    {p.title}
                  </span>
                  <span
                    className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12px]"
                    style={{ ...ui, color: 'var(--muted)' }}
                  >
                    <span>Added {savedOn(p.savedAt)}</span>
                    <ReadMark entry={history[p.slug]} />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleSave({ slug: p.slug, title: p.title });
                  }}
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
                  style={{ color: 'var(--muted)' }}
                  aria-label={`Remove “${p.title}” from saved`}
                  title="Remove"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          {pages > 1 ? (
            <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Favorites pages">
              <button
                type="button"
                onClick={() => {
                  go(current - 1);
                }}
                disabled={current === 1}
                className={`${quietBtn} gap-1 disabled:opacity-40 disabled:cursor-default`}
                style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              >
                <ChevronLeft className="size-4" aria-hidden="true" /> Newer
              </button>
              <span className="text-[13px] tabular-nums" style={{ ...ui, color: 'var(--muted)' }} aria-live="polite">
                Page {current} of {pages}
              </span>
              <button
                type="button"
                onClick={() => {
                  go(current + 1);
                }}
                disabled={current === pages}
                className={`${quietBtn} gap-1 disabled:opacity-40 disabled:cursor-default`}
                style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              >
                Older <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </nav>
          ) : null}
        </>
      )}
    </main>
  );
}
