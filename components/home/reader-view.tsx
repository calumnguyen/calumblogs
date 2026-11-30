'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bookmark, Shuffle, Volume2 } from 'lucide-react';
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

interface ReaderViewProps {
  writings: WritingSummary[];
}

/** "I'm here to read" — just the words: a quote, filters, the list. */
export function ReaderView({ writings }: ReaderViewProps): React.JSX.Element {
  const router = useRouter();
  const { email, saved, openSignIn } = useAccount();
  const [category, setCategory] = useState<CategoryTab>('all');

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

  const randomEntry = (): void => {
    const pool = filtered.length > 0 ? filtered : literary;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) router.push(`/blogs/${picked.slug}`);
  };

  const latest = literary[0];

  return (
    <main className="mx-auto max-w-3xl px-6 sm:px-10 pt-12 sm:pt-16 pb-10">
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <p
          className="mb-6 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
        >
          The reading room · notes, unsent letters &amp; poems
        </p>
        <RotatingQuote size="sm" align="left" />

        <div
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium"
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
            <Shuffle className="size-3.5" />
            <span>Pick one for me</span>
          </button>
        </div>
      </motion.header>

      {/* Saved for later */}
      {email && saved.length > 0 ? (
        <section className="mt-12" aria-label="Saved for later">
          <p
            className="mb-3 text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
          >
            Saved for later · {saved.length}
          </p>
          <div className="flex flex-wrap gap-2">
            {saved.map((p) => (
              <Link
                key={p.slug}
                href={`/blogs/${p.slug}`}
                className="rounded-full border px-3.5 py-1 text-sm transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-rose)]"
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
          <Bookmark className="size-3.5" />
          <span>
            Want to keep a piece? Tap the bookmark — sign in with a magic key, no
            password.
          </span>
        </button>
      ) : null}

      {/* Filters */}
      <div
        className="mt-12 flex items-center gap-6 border-b"
        style={{ borderColor: 'var(--border)', fontFamily: 'var(--font-ui)' }}
      >
        {(
          [
            { id: 'all', label: `All ${String(counts.all)}` },
            { id: 'note', label: `Notes ${String(counts.note)}` },
            { id: 'poem', label: `Poems ${String(counts.poem)}` },
          ] as { id: CategoryTab; label: string }[]
        ).map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setCategory(tab.id);
              }}
              className="relative pb-3 text-sm font-medium transition-colors cursor-pointer"
              style={{ color: active ? 'var(--ink)' : 'var(--muted)' }}
            >
              {tab.label}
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
        {filtered.map((item, idx) => (
          <li key={item.slug} className="relative" style={{ borderColor: 'var(--border)' }}>
            <Link href={`/blogs/${item.slug}`} className="group block py-6 pr-10">
              <div className="flex items-baseline gap-3 min-w-0">
                <span
                  className="w-6 shrink-0 text-[13px] tabular-nums"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                >
                  {formatIndexNumber(idx)}
                </span>
                <h2
                  className="text-xl sm:text-2xl font-normal truncate transition-colors group-hover:text-[var(--accent-rose)]"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                >
                  {item.title}
                </h2>
                {item.audio ? (
                  <Volume2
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
    </main>
  );
}
