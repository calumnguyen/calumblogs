'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AudioBreezeIcon,
  CompassMossIcon,
  PressedFlowerIcon,
  QuillLeafIcon,
  ReadingLampIcon,
  VerseSprigIcon,
} from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { RotatingQuote } from '@/components/audience/rotating-quote';
import { SaveButton } from '@/components/account/save-button';
import { useAccount } from '@/components/account/account-provider';
import {
  formatIndexNumber,
  isLiterary,
  kindLabel,
  shortLang,
  type WritingSummary,
} from '@/lib/writings';

type CategoryTab = 'all' | 'note' | 'poem';

const PAGE_SIZE = 10;
const TABS: CategoryTab[] = ['all', 'note', 'poem'];

/** Page numbers to show: all of them when few, else 1 … around … last. */
function pageWindow(current: number, pages: number): (number | null)[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(current - 1, pages - 3));
  const to = Math.min(pages - 1, Math.max(current + 1, 4));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [1, ...(from > 2 ? [null] : []), ...middle, ...(to < pages - 1 ? [null] : []), pages];
}

interface ReaderViewProps {
  writings: WritingSummary[];
}

/** "I'm here to read" — just the words: a quote, filters, the list. */
export function ReaderView({ writings }: ReaderViewProps): React.JSX.Element {
  const router = useRouter();
  const { email, saved, openSignIn } = useAccount();
  const [category, setCategory] = useState<CategoryTab>('all');
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLDivElement>(null);

  // Start from ?type=…&page=N so a refresh, a shared link, or coming back
  // from a piece lands on the same page of the list.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const n = Number(params.get('page'));
    /* eslint-disable react-hooks/set-state-in-effect */
    if (TABS.includes(type as CategoryTab)) setCategory(type as CategoryTab);
    if (Number.isInteger(n) && n > 1) setPage(n);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const literary = useMemo(
    () => writings.filter((w) => isLiterary(w.kind)),
    [writings],
  );

  const counts = useMemo(
    () => ({
      all: literary.length,
      note: literary.filter((w) => w.kind === 'note' || w.kind === 'essay').length,
      poem: literary.filter((w) => w.kind === 'poem').length,
    }),
    [literary],
  );

  const filtered = useMemo(
    () =>
      literary.filter((w) => {
        if (category === 'note') return w.kind === 'note' || w.kind === 'essay';
        if (category === 'poem') return w.kind === 'poem';
        return true;
      }),
    [literary, category],
  );

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const firstIndex = (current - 1) * PAGE_SIZE;
  const shown = filtered.slice(firstIndex, firstIndex + PAGE_SIZE);

  const syncUrl = (nextCategory: CategoryTab, nextPage: number): void => {
    const params = new URLSearchParams(window.location.search);
    params.delete('type');
    params.delete('page');
    if (nextCategory !== 'all') params.set('type', nextCategory);
    if (nextPage > 1) params.set('page', String(nextPage));
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}`,
    );
  };

  const pickCategory = (next: CategoryTab): void => {
    setCategory(next);
    setPage(1);
    syncUrl(next, 1);
  };

  const goTo = (n: number): void => {
    const next = Math.min(Math.max(1, n), pages);
    setPage(next);
    syncUrl(category, next);
    // Back to the top of the list, not the top of the page.
    listTop.current?.scrollIntoView({ block: 'start' });
  };

  const randomEntry = (): void => {
    const pool = filtered.length > 0 ? filtered : literary;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) router.push(`/blogs/${picked.slug}`);
  };

  const latest = literary[0];

  return (
    <main className="mx-auto max-w-3xl px-6 sm:px-10 pt-12 sm:pt-16 pb-10">
      <header>
        <EditorialReveal delay={0.04} y={10}>
          <h1
            className="mb-6 inline-flex items-center gap-2 text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
          >
            <ReadingLampIcon className="size-4.5" />
            <span>The reading room · notes, unsent letters &amp; poems</span>
          </h1>
        </EditorialReveal>
        <EditorialReveal delay={0.16}>
          <RotatingQuote size="sm" align="left" />
        </EditorialReveal>

        <EditorialReveal
          delay={0.32}
          y={10}
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium"
        >
          <div
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            {latest ? (
              <Link
                href={`/blogs/${latest.slug}`}
                className="underline underline-offset-4 hover:opacity-75"
                style={{ color: 'var(--ink)' }}
              >
                Read the latest →
              </Link>
            ) : null}
            <button
              type="button"
              onClick={randomEntry}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-rose)] cursor-pointer"
              style={{ color: 'var(--ink-soft)' }}
            >
              <CompassMossIcon className="size-3.5" />
              <span>Pick one for me</span>
            </button>
          </div>
        </EditorialReveal>
      </header>

      {/* Saved for later */}
      {email && saved.length > 0 ? (
        <section className="mt-12" aria-labelledby="saved-strip">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2
              id="saved-strip"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
            >
              <PressedFlowerIcon className="size-4" />
              <span>Saved · {saved.length}</span>
            </h2>
            <Link
              href="/saved"
              className="text-[13px] hover:text-[var(--ink)]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              See all →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {saved.slice(0, 4).map((p) => (
              <Link
                key={p.slug}
                href={`/blogs/${p.slug}`}
                className="max-w-full truncate rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-rose)]"
                style={{
                  fontFamily: 'var(--font-display)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {p.title}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {email === null ? (
        <button
          type="button"
          onClick={() => {
            openSignIn();
          }}
          className="mt-10 inline-flex items-center gap-2 text-[13px] transition-colors hover:text-[var(--ink)] cursor-pointer"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
        >
          <PressedFlowerIcon className="size-3.5" aria-hidden={true} />
          <span>Sign in to save pieces</span>
        </button>
      ) : null}

      {/* Filters */}
      <div
        ref={listTop}
        className="mt-12 flex scroll-mt-28 items-center gap-4 sm:gap-6 border-b"
        style={{ borderColor: 'var(--border)', fontFamily: 'var(--font-ui)' }}
      >
        {(
          [
            { id: 'all', label: `All ${String(counts.all)}`, Icon: CompassMossIcon },
            { id: 'note', label: `Notes ${String(counts.note)}`, Icon: QuillLeafIcon },
            { id: 'poem', label: `Poems ${String(counts.poem)}`, Icon: VerseSprigIcon },
          ] as {
            id: CategoryTab;
            label: string;
            Icon: typeof CompassMossIcon;
          }[]
        ).map((tab) => {
          const active = category === tab.id;
          const TabIcon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                pickCategory(tab.id);
              }}
              className="relative inline-flex items-center gap-1.5 pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer"
              style={{ color: active ? 'var(--ink)' : 'var(--muted)' }}
            >
              <TabIcon className={`size-4 ${active ? 'opacity-100' : 'opacity-65'}`} />
              <span>{tab.label}</span>
              {active ? (
                <span
                  className="absolute inset-x-0 -bottom-px h-[1.5px]"
                  style={{ backgroundColor: 'var(--accent-rose)' }}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {shown.map((item, idx) => (
          <li key={item.slug} className="relative" style={{ borderColor: 'var(--border)' }}>
            <Link href={`/blogs/${item.slug}`} className="group block py-6 pr-10">
              <div className="flex items-baseline gap-3 min-w-0">
                <span
                  className="w-6 shrink-0 text-[13px] tabular-nums"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                >
                  {formatIndexNumber(firstIndex + idx)}
                </span>
                <h2
                  className="text-xl sm:text-2xl font-normal truncate transition-colors group-hover:text-[var(--accent-rose)]"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  lang={item.lang === 'vi' ? 'vi' : undefined}
                >
                  {item.title}
                </h2>
                {item.audio ? (
                  <AudioBreezeIcon
                    className="size-3.5 shrink-0"
                    style={{ color: 'var(--accent)' }}
                    aria-label="Contains audio"
                  />
                ) : null}
              </div>
              <p
                className="mt-1 pl-9 text-[13px] tabular-nums"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                {kindLabel(item.kind)} · {shortLang(item.lang)} ·{' '}
                {item.readingMinutes} min
              </p>
              {item.excerpt ?? item.description ? (
                <p
                  className="mt-2 pl-9 text-sm sm:text-base leading-relaxed line-clamp-2"
                  style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
                >
                  {(item.excerpt ?? item.description).trim().replace(/\n+/g, ' / ')}
                </p>
              ) : null}
            </Link>
            <SaveButton
              slug={item.slug}
              title={item.title}
              variant="icon"
              className="absolute right-0 top-6"
            />
          </li>
        ))}
      </ul>

      {pages > 1 ? (
        <nav
          className="mt-4 flex items-center justify-between gap-2 border-t pt-6"
          style={{ borderColor: 'var(--border)', fontFamily: 'var(--font-ui)' }}
          aria-label="Writing pages"
        >
          <button
            type="button"
            onClick={() => {
              goTo(current - 1);
            }}
            disabled={current === 1}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-sm font-medium transition-colors hover:text-[var(--accent-rose)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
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
                      goTo(n);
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
              goTo(current + 1);
            }}
            disabled={current === pages}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-sm font-medium transition-colors hover:text-[var(--accent-rose)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
            style={{ color: 'var(--ink)' }}
            aria-label="Older pieces"
          >
            <span className="hidden sm:inline" aria-hidden="true">
              Older
            </span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </nav>
      ) : null}
    </main>
  );
}
