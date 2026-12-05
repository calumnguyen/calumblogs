'use client';

import React, { useCallback, useEffect, useEffectEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Eye, FastForward, PenLine } from 'lucide-react';
import { useReadingHistory } from '@/components/account/reading-history-provider';
import { useReadingProgress } from '@/components/blog/use-reading-progress';
import { MarkdownPreview } from '@/components/write/markdown-preview';
import { crushReadingKey } from '@/lib/reading-history';
import { Typewriter, useReducedMotion } from './typewriter';
import { WaxSeal } from './crush-room';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };
const display: React.CSSProperties = { fontFamily: 'var(--font-display)' };

export interface CrushLetterPiece {
  slug: string;
  title: string;
  body: string;
  date: string;
  location: string;
  align: 'left' | 'center';
  hidden: boolean;
}

function longDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  );
}

const STAGGER_MS = 260;

/**
 * The opened letter. Remembers how far in they got, so the room can show it as read
 * or offer to pick up where they stopped.
 */
function LetterPaper({
  piece,
  reveal,
  title,
}: {
  piece: CrushLetterPiece;
  reveal: 'wait' | 'on' | 'all';
  title: React.ReactNode;
}): React.JSX.Element {
  const { body, read, finish } = useReadingProgress(crushReadingKey(piece.slug), true);
  const markRead = useEffectEvent(finish);
  const centered = piece.align === 'center';

  // Stagger each paragraph / stanza so the letter seems to write itself.
  useEffect(() => {
    if (reveal !== 'on') return;
    const blocks = body.current?.querySelectorAll<HTMLElement>('.mdx > *') ?? [];
    blocks.forEach((el, i) => {
      el.style.animationDelay = `${String(i * STAGGER_MS)}ms`;
    });
    const sign = body.current?.parentElement?.querySelector<HTMLElement>('.crush-sign');
    if (sign) sign.style.animationDelay = `${String(blocks.length * STAGGER_MS + 300)}ms`;
  }, [body, reveal]);

  // A short letter fits on screen and never scrolls: once it has fully appeared, it's read.
  useEffect(() => {
    if (read || reveal === 'wait') return;
    const blocks = body.current?.querySelectorAll('.mdx > *').length ?? 0;
    const t = window.setTimeout(
      () => {
        const rect = body.current?.getBoundingClientRect();
        if (rect && rect.height > 0 && rect.bottom <= window.innerHeight) markRead();
      },
      reveal === 'on' ? blocks * STAGGER_MS + 1200 : 1500,
    );
    return () => {
      window.clearTimeout(t);
    };
  }, [body, read, reveal]);

  return (
    <article className="crush-paper rounded-[28px] px-5 py-9 sm:px-12 sm:py-14">
      <p className="text-[12px] font-medium" style={{ ...ui, color: 'var(--crush)' }}>
        {longDate(piece.date)}
        {piece.location ? ` · ${piece.location}` : ''}
      </p>
      <h1
        className={`mt-3 text-[2.1rem] sm:text-5xl leading-tight tracking-tight ${centered ? 'text-center' : ''}`}
        style={{ ...display, color: 'var(--ink)' }}
      >
        {title}
      </h1>
      <div
        ref={body}
        data-reveal={reveal}
        className={`crush-body mt-8 ${centered ? 'poem-body text-center' : 'prose-editorial'}`}
      >
        <MarkdownPreview source={piece.body} />
      </div>
      <p
        className="crush-sign mt-12 text-right text-2xl italic"
        data-reveal={reveal}
        style={{ ...display, color: 'var(--ink-soft)' }}
      >
        — C.
      </p>
    </article>
  );
}

/**
 * A letter for the crush: it arrives sealed. Opening it types the title out,
 * then the words appear a line at a time, as if being written. "Show it all"
 * skips ahead; reduced motion opens it already written.
 */
export function CrushLetter({
  piece,
  name,
  preview,
  resume = false,
}: {
  piece: CrushLetterPiece;
  name: string;
  preview: boolean;
  /** Coming back to finish it: skip the ceremony and open where they stopped. */
  resume?: boolean;
}): React.JSX.Element {
  const reduced = useReducedMotion();
  const { history } = useReadingHistory();
  const [opened, setOpened] = useState(resume);
  const [titled, setTitled] = useState(false);
  const [skipped, setSkipped] = useState(resume);
  const alreadyRead = history[crushReadingKey(piece.slug)]?.progress === 100;

  const showAll = reduced || skipped;
  const reveal = showAll ? 'all' : titled ? 'on' : 'wait';

  const onTitled = useCallback((): void => {
    setTitled(true);
  }, []);

  return (
    <main className="crush-room relative mx-auto w-full max-w-2xl px-4 sm:px-8 pt-6 sm:pt-12 pb-20">
      <div className="mb-8 flex items-center justify-between gap-3">
        <Link
          href="/crush"
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-1 text-[13px]"
          style={{ ...ui, color: 'var(--muted)' }}
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All letters
        </Link>
        {opened && !showAll ? (
          <button
            type="button"
            onClick={() => {
              setSkipped(true);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] cursor-pointer"
            style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
          >
            <FastForward className="size-3.5" aria-hidden="true" /> Show it all
          </button>
        ) : null}
      </div>

      {preview ? (
        <p
          className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-[13px]"
          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
        >
          <span className="inline-flex items-center gap-2">
            <Eye className="size-4" aria-hidden="true" />
            {piece.hidden ? 'Hidden: only you can see this one.' : 'This is what they see.'}
          </span>
          <Link href="/write" className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--ink)' }}>
            <PenLine className="size-3.5" aria-hidden="true" /> Edit in Writing
          </Link>
        </p>
      ) : null}

      {!opened && !reduced ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <button
            type="button"
            onClick={() => {
              setOpened(true);
            }}
            aria-label={`Open the letter “${piece.title}”`}
            className="crush-envelope crush-sealed group w-full max-w-md rounded-[28px] px-6 py-12 text-center cursor-pointer"
          >
            <p className="text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
              {name ? `For ${name}` : 'For you'}
            </p>
            <p className="mt-2 text-[1.9rem] leading-tight tracking-tight" style={{ ...display, color: 'var(--ink)' }}>
              {piece.title}
            </p>
            <span className="mt-8 flex justify-center">
              <WaxSeal size="lg" />
            </span>
            <span
              className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium"
              style={{ ...ui, color: 'var(--crush)' }}
            >
              {alreadyRead ? (
                <>
                  <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" /> Read · tap to open again
                </>
              ) : (
                'Tap to open'
              )}
            </span>
          </button>
        </div>
      ) : (
        <LetterPaper
          piece={piece}
          reveal={reveal}
          title={
            showAll ? (
              piece.title
            ) : (
              <Typewriter text={piece.title} speed={42} delay={200} caret={!titled} onDone={onTitled} />
            )
          }
        />
      )}
    </main>
  );
}
