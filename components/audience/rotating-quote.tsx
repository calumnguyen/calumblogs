'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { QUOTE_LINES, type QuoteLine } from '@/lib/audience';

const FALLBACK: QuoteLine = {
  text: 'I hear a train approaching…',
  source: 'A train of many thoughts',
  slug: 'a-train-of-many-thoughts',
};

interface RotatingQuoteProps {
  size?: 'lg' | 'sm';
  intervalMs?: number;
  align?: 'center' | 'left';
}

/** One line of Calum's writing at a time, softly swapping. Click to skip. */
export function RotatingQuote({
  size = 'lg',
  intervalMs = 6500,
  align = 'center',
}: RotatingQuoteProps): React.JSX.Element {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % QUOTE_LINES.length);
    }, intervalMs);
    return () => {
      window.clearInterval(id);
    };
  }, [paused, intervalMs]);

  const quote = QUOTE_LINES[index % QUOTE_LINES.length] ?? FALLBACK;
  const isLarge = size === 'lg';

  return (
    <figure
      className={`relative ${align === 'center' ? 'text-center' : 'text-left'}`}
      onMouseEnter={() => {
        setPaused(true);
      }}
      onMouseLeave={() => {
        setPaused(false);
      }}
    >
      <div
        className={`flex items-center ${align === 'center' ? 'justify-center' : ''} ${isLarge ? 'min-h-[6.75rem] sm:min-h-[7.5rem]' : 'min-h-[4rem]'}`}
      >
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={quote.slug}
            initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={
              isLarge
                ? 'text-[1.7rem] sm:text-4xl lg:text-[2.85rem] italic leading-[1.18] tracking-[-0.015em]'
                : 'text-xl sm:text-2xl italic leading-snug'
            }
            style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
          >
            <button
              type="button"
              className="cursor-pointer text-inherit italic"
              style={{ textAlign: 'inherit' }}
              onClick={() => {
                setIndex((i) => (i + 1) % QUOTE_LINES.length);
              }}
              title="Another line"
            >
              “{quote.text}”
            </button>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <figcaption
        className={`mt-4 flex items-center gap-3 text-[13px] ${align === 'center' ? 'justify-center' : ''}`}
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
      >
        <Link
          href={`/blogs/${quote.slug}`}
          className="transition-colors hover:text-[var(--accent-rose)]"
        >
          — {quote.source}
        </Link>
        <span className="flex gap-1" aria-hidden="true">
          {QUOTE_LINES.map((q, i) => (
            <span
              key={q.slug}
              className="h-[3px] rounded-full transition-all duration-500"
              style={{
                width: i === index ? 14 : 4,
                backgroundColor: i === index ? 'var(--accent-rose)' : 'var(--border-strong)',
              }}
            />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
