'use client';

import React, { useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import {
  AudioBreezeIcon,
  CompassMossIcon,
  QuillLeafIcon,
  ReadingLampIcon,
  VerseSprigIcon,
} from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import type { QuoteLine } from '@/lib/audience';
import { RotatingQuote } from '@/components/audience/rotating-quote';
import { StillLifeArtwork } from '@/components/hero/still-life-artwork';
import { SaveButton } from '@/components/account/save-button';
import { SubscribeForm } from '@/components/account/subscribe-form';
import { useAccount } from '@/components/account/account-provider';
import { useReadingHistory } from '@/components/account/reading-history-provider';
import { ReadMark } from '@/components/account/read-mark';
import { FeaturedMark } from '@/components/editorial/featured-mark';
import { Pagination, pageSlice, useWritingListState, type WritingFilter } from '@/components/editorial/pagination';
import { formatIndexNumber, isLiterary, latestByDate, kindLabel, shortLang, type WritingSummary } from '@/lib/writings';

type CategoryTab = WritingFilter;

const PAGE_SIZE = 10;

interface ReaderViewProps {
  writings: WritingSummary[];
  /** The rotating lines (managed in the author room). */
  quotes?: QuoteLine[];
}

/** "I'm here to read" — just the words: a quote, filters, the list. */
export function ReaderView({ writings, quotes }: ReaderViewProps): React.JSX.Element {
  const router = useRouter();
  const { email, saved, openSignIn } = useAccount();
  const { history } = useReadingHistory();
  const { filter: category, page, pickFilter: pickCategory, setPage } = useWritingListState();
  const listTop = useRef<HTMLDivElement>(null);

  const literary = useMemo(() => writings.filter((w) => isLiterary(w.kind)), [writings]);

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

  const { pages, current, start: firstIndex, end } = pageSlice(filtered.length, page, PAGE_SIZE);
  const shown = filtered.slice(firstIndex, end);

  const goTo = (next: number): void => {
    setPage(next);
    // Back to the top of the list, not the top of the page.
    listTop.current?.scrollIntoView({ block: 'start' });
  };

  const randomEntry = (): void => {
    const pool = filtered.length > 0 ? filtered : literary;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) router.push(`/blogs/${picked.slug}`);
  };

  const latest = latestByDate(literary);
  const unfinished = literary
    .filter(({ slug }) => {
      const entry = history[slug];
      return entry && entry.progress > 0 && entry.progress < 100;
    })
    .sort((a, b) => (history[b.slug]?.updatedAt ?? 0) - (history[a.slug]?.updatedAt ?? 0))
    .slice(0, 3);

  return (
    <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-6xl rounded-2xl px-5 sm:px-10 lg:px-12 pt-8 sm:pt-12 pb-10">
      {/* Hero: a rotating line on the left, the still life on the right. */}
      <header className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="relative z-10 lg:col-span-6">
          <EditorialReveal delay={0.04} y={10}>
            <h1
              className="inline-flex items-center gap-2 text-[13px] font-medium"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
            >
              <ReadingLampIcon className="size-4.5" />
              <span>The reading room · notes, unsent letters &amp; poems</span>
            </h1>
          </EditorialReveal>

          <EditorialReveal delay={0.16} className="mt-6 sm:mt-8">
            <RotatingQuote size="lg" align="left" quotes={quotes} />
          </EditorialReveal>

          <EditorialReveal as="p" delay={0.3} className="mt-6 max-w-md text-base sm:text-lg leading-relaxed">
            <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              Short lived moments. Late-night notes, confessions, and occasional poems by Calum Nguyen.
            </span>
          </EditorialReveal>

          <EditorialReveal
            delay={0.42}
            y={10}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium"
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2" style={{ fontFamily: 'var(--font-ui)' }}>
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
              <a
                href="#writings"
                onClick={(e) => {
                  e.preventDefault();
                  listTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="transition-colors hover:text-[var(--ink)]"
                style={{ color: 'var(--muted)' }}
              >
                ↓ {counts.all} entries
              </a>
            </div>
          </EditorialReveal>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center lg:col-span-6 lg:justify-end"
        >
          <StillLifeArtwork className="w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[490px]" />
        </motion.div>
      </header>

      <div className="max-w-3xl">
        {unfinished.length > 0 ? (
          <section className="mt-12" aria-labelledby="continue-reading">
            <h2 id="continue-reading" className="mb-3 text-[13px] font-medium" style={{ color: 'var(--accent-rose)' }}>
              Continue reading
            </h2>
            <ul className="flex flex-wrap gap-2">
              {unfinished.map(({ slug, title }) => (
                <li key={slug} className="max-w-full">
                  <Link
                    href={`/blogs/${slug}?resume=1`}
                    className="inline-flex max-w-full items-baseline gap-2 rounded-full border px-3.5 py-1.5 text-sm hover:text-[var(--accent-rose)]"
                    style={{ borderColor: 'var(--border)', fontFamily: 'var(--font-display)' }}
                  >
                    <span className="truncate">{title}</span>
                    <span
                      className="shrink-0 text-[12px] tabular-nums"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                    >
                      {history[slug]?.progress ?? 0}%
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Saved for later */}
        {email && saved.length > 0 ? (
          <section className="mt-12" aria-labelledby="saved-strip">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2
                id="saved-strip"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
              >
                <Bookmark className="size-4" fill="currentColor" aria-hidden="true" />
                <span>Favorites · {saved.length}</span>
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
            <Bookmark className="size-3.5" aria-hidden="true" />
            <span>Sign in to keep your favorites</span>
          </button>
        ) : null}

        {/* Filters */}
        <div
          ref={listTop}
          id="writings"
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
          {shown.map((item, idx) => {
            const reading = history[item.slug];
            const read = reading?.progress === 100;
            return (
              <li key={item.slug} className="relative" style={{ borderColor: 'var(--border)' }}>
                <Link
                  href={reading && !read ? `/blogs/${item.slug}?resume=1` : `/blogs/${item.slug}`}
                  className="group block py-6 pr-10"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span
                      className="w-6 shrink-0 text-[13px] tabular-nums"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                    >
                      {formatIndexNumber(firstIndex + idx)}
                    </span>
                    <h2
                      className="text-xl sm:text-2xl font-normal truncate transition-colors group-hover:text-[var(--accent-rose)]"
                      style={{ fontFamily: 'var(--font-display)', color: read ? 'var(--muted)' : 'var(--ink)' }}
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
                    className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 pl-9 text-[13px] tabular-nums"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                  >
                    <span>
                      {kindLabel(item.kind)} · {shortLang(item.lang)} · {item.readingMinutes} min
                    </span>
                    {item.featured ? <FeaturedMark /> : null}
                  <ReadMark entry={reading} />
                  </p>
                  {(item.excerpt ?? item.description) ? (
                    <p
                      className="mt-2 pl-9 text-sm sm:text-base leading-relaxed line-clamp-2"
                      style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
                    >
                      {(item.excerpt ?? item.description).trim().replace(/\n+/g, ' / ')}
                    </p>
                  ) : null}
                </Link>
                <SaveButton slug={item.slug} title={item.title} variant="icon" className="absolute right-0 top-6" />
              </li>
            );
          })}
        </ul>

        <Pagination current={current} pages={pages} onChange={goTo} className="mt-4" />
        <SubscribeForm className="mt-12" />
      </div>
    </main>
  );
}
