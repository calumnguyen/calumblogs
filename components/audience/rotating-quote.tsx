'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { QUOTE_LINES, type QuoteLine } from '@/lib/audience';
import { langOf } from '@/lib/lang';

const FALLBACK: QuoteLine = {
  text: 'I hear a train approaching…',
  source: 'A train of many thoughts',
  slug: 'a-train-of-many-thoughts',
};

interface RotatingQuoteProps {
  size?: 'lg' | 'sm';
  intervalMs?: number;
  align?: 'center' | 'left';
  /** Lines from the author room; the built-in ones until they arrive. */
  quotes?: QuoteLine[];
}

/** One line of Calum's writing at a time, softly swapping. Click to skip. */
export function RotatingQuote({
  size = 'lg',
  intervalMs = 6500,
  align = 'center',
  quotes,
}: RotatingQuoteProps): React.JSX.Element {
  const lines = quotes ?? QUOTE_LINES;
  const count = Math.max(lines.length, 1);
  const several = lines.length > 1;
  const [index, setIndex] = useState(0);
  /** Paused by hover or keyboard focus (temporary). */
  const [hovering, setHovering] = useState(false);
  /** Paused with the button (sticks), or by a reduce-motion setting. */
  const [stopped, setStopped] = useState(false);
  const paused = hovering || stopped;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStopped(true);
    }
  }, []);

  useEffect(() => {
    if (paused || !several) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, intervalMs);
    return () => {
      window.clearInterval(id);
    };
  }, [paused, several, intervalMs, count]);

  const quote = lines[index % count] ?? FALLBACK;
  const isLarge = size === 'lg';

  return (
    <figure
      className={`relative ${align === 'center' ? 'text-center' : 'text-left'}`}
      onMouseEnter={() => {
        setHovering(true);
      }}
      onMouseLeave={() => {
        setHovering(false);
      }}
      onFocus={() => {
        setHovering(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHovering(false);
      }}
    >
      <div
        className={`flex items-center ${align === 'center' ? 'justify-center' : ''} ${isLarge ? 'min-h-[6.75rem] sm:min-h-[7.5rem]' : 'min-h-[4rem]'}`}
      >
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={`${String(index % count)}-${quote.text}`}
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
            lang={langOf(quote.text)}
          >
            <button
              type="button"
              className="cursor-pointer text-inherit italic"
              style={{ textAlign: 'inherit' }}
              onClick={() => {
                setIndex((i) => (i + 1) % count);
              }}
              title="Another line"
              aria-label={`“${quote.text}”. Show another line`}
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
          className="inline-flex items-center gap-2 py-2 transition-colors hover:text-[var(--accent-rose)]"
        >
          <span className="h-px w-5 bg-current opacity-60" aria-hidden="true" />
          {quote.source}
        </Link>
        {several ? (
          <>
            <button
              type="button"
              onClick={() => {
                setStopped((v) => !v);
              }}
              aria-label={stopped ? 'Resume rotating quotes' : 'Pause rotating quotes'}
              className="-mx-1 inline-flex size-9 items-center justify-center rounded-full transition-colors hover:text-[var(--ink)] cursor-pointer"
            >
              {stopped ? (
                <Play className="size-3" aria-hidden="true" />
              ) : (
                <Pause className="size-3" aria-hidden="true" />
              )}
            </button>
            <span className="flex gap-1" aria-hidden="true">
              {lines.map((q, i) => (
                <span
                  key={`${String(i)}-${q.slug}`}
                  className="h-[3px] rounded-full transition-all duration-500"
                  style={{
                    width: i === index % count ? 14 : 4,
                    backgroundColor: i === index % count ? 'var(--accent-rose)' : 'var(--border-strong)',
                  }}
                />
              ))}
            </span>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
