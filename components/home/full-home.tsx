'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AudioBreezeIcon,
  CompassMossIcon,
  QuillLeafIcon,
  VerseSprigIcon,
} from '@/components/botanical/botanical-icons';
import { BotanicalCorner, VineDivider } from '@/components/botanical/botanical-dividers';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { useVariant } from '@/components/theme/variant-provider';
import { StillLifeArtwork } from '@/components/hero/still-life-artwork';
import {
  Pagination,
  pageSlice,
  useWritingListState,
  type WritingFilter,
} from '@/components/editorial/pagination';
import {
  formatIndexNumber,
  isLiterary,
  kindLabel,
  shortLang,
  type WritingSummary,
} from '@/lib/writings';

interface FullHomeProps {
  writings: WritingSummary[];
}

type CategoryTab = WritingFilter;

/** Midnight: a plain list, ten to a page. */
const LIST_PAGE = 10;
/** Letters: page one is featured + 6 + pull quote + 9; then grids of 12. */
const ZINE_FIRST_PAGE = 16;
const ZINE_PAGE = 12;


/** "Show me everything" — the original full editorial homepage. */
export function FullHome({ writings }: FullHomeProps): React.JSX.Element {
  const router = useRouter();
  const { variant } = useVariant();
  const isPaper = variant === 'paper';

  const { filter: category, page, pickFilter, setPage } = useWritingListState();

  const literaryWritings = useMemo(() => {
    return writings.filter((w) => isLiterary(w.kind));
  }, [writings]);

  const counts = useMemo(() => {
    const all = literaryWritings.length;
    const note = literaryWritings.filter(
      (w) => w.kind === 'note' || w.kind === 'essay',
    ).length;
    const poem = literaryWritings.filter((w) => w.kind === 'poem').length;
    return { all, note, poem };
  }, [literaryWritings]);

  const filtered = useMemo(() => {
    return literaryWritings.filter((item) => {
      if (category === 'note') {
        return item.kind === 'note' || item.kind === 'essay';
      }
      if (category === 'poem') {
        return item.kind === 'poem';
      }
      return true;
    });
  }, [literaryWritings, category]);

  const handleRandomEntry = (): void => {
    const pool = filtered.length > 0 ? filtered : literaryWritings;
    if (pool.length === 0) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      router.push(`/blogs/${picked.slug}`);
    }
  };

  const latestEntry = literaryWritings[0];

  const goToPage = (next: number): void => {
    setPage(next);
    // Back to the top of the list, not the top of the page.
    document.getElementById('writings')?.scrollIntoView({ block: 'start' });
  };

  if (isPaper) {
    const { pages, current, start, end } = pageSlice(
      filtered.length,
      page,
      ZINE_PAGE,
      ZINE_FIRST_PAGE,
    );
    const onFirstPage = current === 1;
    const pageItems = filtered.slice(start, end);
    // Page one keeps the editorial spread; later pages are a plain grid.
    const featured = onFirstPage ? pageItems[0] : undefined;
    const rest = onFirstPage ? pageItems.slice(1) : pageItems;
    const firstBatch = onFirstPage ? rest.slice(0, 6) : rest;
    const remainingBatch = onFirstPage ? rest.slice(6) : [];
    const gridStart = onFirstPage ? 1 : start;

    return (
      <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-6xl rounded-2xl px-5 sm:px-10 lg:px-12 pt-7 sm:pt-11 pb-10">
        {/* Hero — Asymmetric Gallery Spread (Painting Left, Typography Right) */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-start"
          >
            <StillLifeArtwork className="w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[440px]" />
          </motion.div>

          <div className="lg:col-span-7 flex flex-col justify-between py-2 lg:py-4">
            <EditorialReveal
              delay={0.04}
              y={10}
              className="flex items-center gap-3 text-[13px] font-medium"
            >
              <span style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
                Gôn. Lùm. · California &amp; Saigon
              </span>
              <span
                className="h-px w-6"
                style={{ backgroundColor: 'var(--border-strong)' }}
                aria-hidden="true"
              />
              <span
                className="tabular-nums"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                11:12 PM
              </span>
            </EditorialReveal>

            <div className="my-10 lg:my-0">
              <h1
                className="text-4xl sm:text-5xl lg:text-[3.85rem] font-normal tracking-[-0.026em] leading-[1.05]"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                <EditorialReveal as="span" delay={0.14} className="lg:whitespace-nowrap">
                  Short-lived moments
                </EditorialReveal>
                <br />
                <EditorialReveal as="span" delay={0.26} className="italic">
                  <span style={{ fontFamily: 'var(--font-body)' }}>
                    &amp; unsent letters.
                  </span>
                </EditorialReveal>
              </h1>
              <EditorialReveal
                as="p"
                delay={0.38}
                className="mt-6 max-w-md text-base sm:text-lg leading-relaxed"
              >
                <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
                  Notes, confessions, and poems by Calum Nguyen.
                </span>
              </EditorialReveal>
            </div>

            <EditorialReveal delay={0.48} y={10} className="space-y-3">
              <div
                className="h-px w-10"
                style={{ backgroundColor: 'var(--border-strong)' }}
                aria-hidden="true"
              />
              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                <button
                  type="button"
                  onClick={handleRandomEntry}
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 transition-colors hover:text-[var(--accent-rose)] cursor-pointer"
                  style={{ color: 'var(--ink)' }}
                >
                  <CompassMossIcon className="size-3.5" />
                  <span>Random note</span>
                </button>
                <a
                  href="#writings"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  Browse {counts.all} writings ↓
                </a>
              </div>
            </EditorialReveal>
          </div>
        </header>

        {/* Clean Filter Row */}
        <div
          id="writings"
          className="mt-16 flex items-center gap-4 sm:gap-6 border-b scroll-mt-20"
          style={{ borderColor: 'var(--border)', fontFamily: 'var(--font-ui)' }}
        >
          {(
            [
              { id: 'all', label: `All (${String(counts.all)})`, Icon: CompassMossIcon },
              { id: 'note', label: `Notes (${String(counts.note)})`, Icon: QuillLeafIcon },
              { id: 'poem', label: `Poems (${String(counts.poem)})`, Icon: VerseSprigIcon },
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
                  pickFilter(tab.id);
                }}
                className="relative pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  color: active ? 'var(--ink)' : 'var(--muted)',
                }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <TabIcon className="size-4 opacity-85" />
                  <span>{tab.label}</span>
                </span>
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

        {/* Sharp Editorial Band for Latest Entry (No rounded-2xl SaaS box) */}
        {featured ? (
          <Link
            href={`/blogs/${featured.slug}`}
            className="group block border-b py-8 transition-colors hover:bg-[var(--surface)]/50"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-baseline">
              <div className="lg:col-span-5 space-y-2">
                <p
                  className="text-[13px] font-medium"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
                >
                  01 · Latest {kindLabel(featured.kind).toLowerCase()} ·{' '}
                  <span style={{ color: 'var(--muted)' }}>
                    {shortLang(featured.lang)}
                  </span>
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-normal tracking-tight group-hover:text-[var(--accent-rose)] transition-colors"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  lang={featured.lang === 'vi' ? 'vi' : undefined}
                >
                  {featured.title}
                </h2>
              </div>

              <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                {featured.excerpt ?? featured.description ? (
                  <p
                    className="text-base sm:text-lg italic leading-relaxed"
                    style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                  >
                    {(featured.excerpt ?? featured.description)
                      .trim()
                      .replace(/\n+/g, ' ')}
                  </p>
                ) : null}
                <span
                  className="shrink-0 text-[13px] font-medium transition-transform duration-200 group-hover:translate-x-0.5"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
                >
                  Read →
                </span>
              </div>
            </div>
          </Link>
        ) : null}

        {/* First Batch: Borderless 3-Column Grid */}
        {firstBatch.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {firstBatch.map((item, idx) => (
              <ZineGridEntry key={item.slug} item={item} displayIndex={gridStart + idx} />
            ))}
          </div>
        ) : null}

        {/* Poetic Pull-Quote Interlude */}
        {remainingBatch.length > 0 ? (
          <div
            className="relative my-14 border-y py-10 text-center"
            style={{ borderColor: 'var(--border)' }}
          >
            <BotanicalCorner position="tl" className="absolute top-2 left-2 opacity-50" />
            <BotanicalCorner position="br" className="absolute bottom-2 right-2 opacity-50" />
            <VineDivider variant="sprig" className="mb-5 opacity-75" />
            <Link
              href="/blogs/pathetic-confession"
              className="group inline-block max-w-2xl space-y-3"
            >
              <blockquote
                className="text-2xl sm:text-3xl italic leading-snug transition-colors group-hover:text-[var(--accent-rose)]"
                style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
              >
                “I, too, am jealous of the wind … that ripples through your clothes.”
              </blockquote>
              <p
                className="text-sm font-medium"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                From Pathetic confession →
              </p>
            </Link>
          </div>
        ) : null}

        {/* Remaining Entries */}
        {remainingBatch.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {remainingBatch.map((item, idx) => (
              <ZineGridEntry key={item.slug} item={item} displayIndex={idx + 7} />
            ))}
          </div>
        ) : null}

        <Pagination current={current} pages={pages} onChange={goToPage} className="mt-14" />
      </main>
    );
  }

  // Variant 1: After Midnight (Nocturnal Cinema Hero + 12-Col Editorial)
  const { pages, current, start, end } = pageSlice(filtered.length, page, LIST_PAGE);
  const shown = filtered.slice(start, end);
  return (
    <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-6xl rounded-2xl px-5 sm:px-10 lg:px-12 pt-7 sm:pt-11 pb-10">
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-4 relative z-10 lg:-mr-10">
          {/* Top Timecode Dateline */}
          <EditorialReveal
            delay={0.04}
            y={10}
            className="flex items-center gap-3 text-[13px] font-medium"
          >
            <span style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
              Gôn. Lùm.
            </span>
            <span
              className="h-px w-6"
              style={{ backgroundColor: 'var(--border-strong)' }}
              aria-hidden="true"
            />
            <span
              className="tabular-nums"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              11:12 PM · California &amp; Saigon
            </span>
          </EditorialReveal>

          {/* Center Display Headline */}
          <div className="my-10 lg:my-0">
            <h1
              className="text-5xl sm:text-6xl lg:text-[4.35rem] font-normal tracking-[-0.028em] leading-[1.03]"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              <EditorialReveal as="span" delay={0.14}>
                I hear a train
              </EditorialReveal>
              <br />
              <EditorialReveal as="span" delay={0.26} className="italic">
                approaching…
              </EditorialReveal>
            </h1>

            <EditorialReveal
              as="p"
              delay={0.38}
              className="mt-6 max-w-md text-base sm:text-lg leading-relaxed"
            >
              <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
                Short lived moments. Late-night notes, confessions, and
                occasional poems by Calum Nguyen.
              </span>
            </EditorialReveal>
          </div>

          {/* Bottom Quiet Entry Cues */}
          <EditorialReveal
            delay={0.48}
            y={10}
            className="flex flex-wrap items-center gap-6 text-sm font-medium"
          >
            <div
              className="flex flex-wrap items-center gap-6"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              {latestEntry ? (
                <Link
                  href={`/blogs/${latestEntry.slug}`}
                  className="underline underline-offset-4 transition-opacity hover:opacity-75"
                  style={{ color: 'var(--ink)' }}
                >
                  Read latest →
                </Link>
              ) : null}
              <button
                type="button"
                onClick={handleRandomEntry}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-rose)] cursor-pointer"
                style={{ color: 'var(--ink-soft)' }}
              >
                <CompassMossIcon className="size-3.5" />
                <span>Random entry</span>
              </button>
              <a
                href="#writings"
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
          className="lg:col-span-6 flex justify-center lg:justify-end"
        >
          <StillLifeArtwork className="w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[490px]" />
        </motion.div>
      </header>

      {/* 12-Col Writings Section */}
      <section
        id="writings"
        className="mt-16 pt-10 border-t grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 scroll-mt-20"
        style={{ borderColor: 'var(--border)' }}
        aria-label="Train of thoughts"
      >
        <aside className="lg:col-span-3 lg:sticky lg:top-24 lg:self-start space-y-5">
          <p
            className="inline-flex items-center gap-2 text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
          >
            <QuillLeafIcon className="size-4" />
            <span>Train of thoughts</span>
          </p>

          <div
            className="flex flex-row lg:flex-col items-start gap-4 lg:gap-2.5"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            {(
              [
                { id: 'all', label: `All (${String(counts.all)})`, Icon: CompassMossIcon },
                { id: 'note', label: `Notes (${String(counts.note)})`, Icon: QuillLeafIcon },
                { id: 'poem', label: `Poems (${String(counts.poem)})`, Icon: VerseSprigIcon },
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
                    pickFilter(tab.id);
                  }}
                  className="text-sm font-medium transition-colors cursor-pointer"
                  style={{
                    color: active ? 'var(--ink)' : 'var(--muted)',
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <TabIcon className={`size-4 ${active ? 'opacity-100' : 'opacity-65'}`} />
                    <span>{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-9">
          <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {shown.map((item, idx) => (
              <li
                key={item.slug}
                className="first:[&>a]:pt-0"
                style={{ borderColor: 'var(--border)' }}
              >
                <Link
                  href={`/blogs/${item.slug}`}
                  className="group block py-7 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className="w-6 shrink-0 text-[13px] tabular-nums"
                        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                      >
                        {formatIndexNumber(start + idx)}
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
                          className="size-3.5 shrink-0 translate-y-0.5"
                          style={{ color: 'var(--accent)' }}
                          aria-label="Contains audio"
                        />
                      ) : null}
                    </div>

                    <span
                      className="pl-9 sm:pl-0 shrink-0 text-[13px] tabular-nums"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                    >
                      {kindLabel(item.kind)} · {shortLang(item.lang)} · {item.readingMinutes} min
                    </span>
                  </div>

                  {item.excerpt ?? item.description ? (
                    <p
                      className="mt-2 pl-9 max-w-2xl text-sm sm:text-base leading-relaxed line-clamp-2 transition-colors group-hover:text-[var(--ink-soft)]"
                      style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
                    >
                      {(item.excerpt ?? item.description).trim().replace(/\n+/g, ' / ')}
                    </p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
          <Pagination current={current} pages={pages} onChange={goToPage} className="mt-2" />
        </div>
      </section>
    </main>
  );
}

function ZineGridEntry({
  item,
  displayIndex,
}: {
  item: WritingSummary;
  displayIndex: number;
}): React.JSX.Element {
  return (
    <Link
      href={`/blogs/${item.slug}`}
      className="group block border-t pt-5 transition-colors hover:border-[var(--border-strong)]"
      style={{ borderColor: 'var(--border)' }}
    >
      <div
        className="flex items-center justify-between gap-2 text-[13px] mb-2.5 tabular-nums"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span>{formatIndexNumber(displayIndex)}</span>
          <span>·</span>
          <span>{kindLabel(item.kind)}</span>
          {item.audio ? (
            <AudioBreezeIcon
              className="size-3"
              style={{ color: 'var(--accent)' }}
              aria-label="Contains audio"
            />
          ) : null}
        </span>
        <span>
          {shortLang(item.lang)} · {item.readingMinutes} min
        </span>
      </div>

      <h3
        className="text-2xl font-normal leading-snug mb-2 group-hover:text-[var(--accent-rose)] transition-colors"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
      >
        {item.title}
      </h3>

      {item.excerpt ?? item.description ? (
        <p
          className="text-sm sm:text-base italic line-clamp-2 leading-relaxed"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
        >
          {(item.excerpt ?? item.description).trim().replace(/\n+/g, ' · ')}
        </p>
      ) : null}
    </Link>
  );
}
