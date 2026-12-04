'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, Heart, PenLine } from 'lucide-react';
import { Typewriter } from './typewriter';

export interface CrushListItem {
  slug: string;
  title: string;
  description: string;
  date: string;
  location: string;
  hidden: boolean;
}

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };
const display: React.CSSProperties = { fontFamily: 'var(--font-display)' };
const body: React.CSSProperties = { fontFamily: 'var(--font-body)' };

function longDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  );
}

/** A wax seal with a heart pressed into it. */
export function WaxSeal({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }): React.JSX.Element {
  const box = size === 'lg' ? 'size-16' : size === 'sm' ? 'size-9' : 'size-12';
  const icon = size === 'lg' ? 'size-6' : size === 'sm' ? 'size-3.5' : 'size-5';
  return (
    <span className={`crush-seal ${box} inline-flex shrink-0 items-center justify-center rounded-full`} aria-hidden="true">
      <Heart className={icon} fill="currentColor" strokeWidth={1.2} />
    </span>
  );
}

/** The crush's own corner: a typed hello, the featured letter, then the rest. */
export function CrushRoom({
  name,
  preview,
  letters,
}: {
  name: string;
  /** The author looking at it the way the crush would. */
  preview: boolean;
  letters: CrushListItem[];
}): React.JSX.Element {
  const [greeted, setGreeted] = useState(false);
  const [hero, ...rest] = letters;

  return (
    <main className="crush-room relative mx-auto w-full max-w-4xl px-4 sm:px-10 pt-8 sm:pt-14 pb-16">
      {preview ? (
        <div
          className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-[13px]"
          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
        >
          <span className="inline-flex items-center gap-2">
            <Eye className="size-4" aria-hidden="true" /> This is what they see. Hidden pieces show only to you.
          </span>
          <Link href="/write/crush" className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--ink)' }}>
            <PenLine className="size-3.5" aria-hidden="true" /> Manage
          </Link>
        </div>
      ) : null}

      <header className="text-center">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-wide" style={{ ...ui, color: 'var(--crush)' }}>
          <Heart className="size-3" fill="currentColor" aria-hidden="true" /> For your eyes only
        </p>
        <h1 className="mt-4 text-[2.4rem] sm:text-6xl leading-[1.05] tracking-tight" style={{ ...display, color: 'var(--ink)' }}>
          <Typewriter
            text={name ? `Hi, ${name}.` : 'Hi, you.'}
            speed={90}
            delay={400}
            onDone={() => {
              setGreeted(true);
            }}
          />
        </h1>
        <p
          className={`mx-auto mt-4 max-w-md text-[16px] sm:text-[17px] leading-relaxed transition-opacity duration-1000 ${greeted ? 'opacity-100' : 'opacity-0'}`}
          style={{ ...body, color: 'var(--muted)' }}
        >
          I wrote these for you. Nobody else can see them.
        </p>
      </header>

      {hero ? (
        <section className={`mt-10 sm:mt-14 transition-[opacity,translate] duration-1000 ${greeted ? 'opacity-100' : 'translate-y-3 opacity-0'}`}>
          <Link href={`/crush/${hero.slug}`} className="crush-envelope group block rounded-[28px] p-6 sm:p-10">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[12px] font-medium" style={{ ...ui, color: 'var(--crush)' }}>
                {longDate(hero.date)}
                {hero.location ? ` · ${hero.location}` : ''}
                {hero.hidden ? ' · Hidden' : ''}
              </p>
              <WaxSeal size="lg" />
            </div>
            <h2 className="mt-4 text-[2rem] sm:text-5xl leading-tight tracking-tight" style={{ ...display, color: 'var(--ink)' }}>
              {hero.title}
            </h2>
            {hero.description ? (
              <p className="mt-4 max-w-2xl text-[16px] sm:text-[18px] leading-relaxed italic" style={{ ...body, color: 'var(--ink-soft)' }}>
                {hero.description}
              </p>
            ) : null}
            <span
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-medium transition-transform group-hover:translate-x-0.5"
              style={{ ...ui, backgroundColor: 'var(--crush)', color: '#fff' }}
            >
              Open the letter <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </section>
      ) : (
        <p className={`mt-14 text-center text-[15px] transition-opacity duration-1000 ${greeted ? 'opacity-100' : 'opacity-0'}`} style={{ ...body, color: 'var(--muted)' }}>
          Nothing here yet. Soon, I promise.
        </p>
      )}

      {rest.length > 0 ? (
        <section
          aria-label="More letters"
          className={`mt-6 grid gap-4 sm:grid-cols-2 transition-opacity delay-300 duration-1000 ${greeted ? 'opacity-100' : 'opacity-0'}`}
        >
          {rest.map((l) => (
            <Link key={l.slug} href={`/crush/${l.slug}`} className="crush-envelope crush-envelope-sm group flex flex-col rounded-3xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                  {longDate(l.date)}
                  {l.hidden ? ' · Hidden' : ''}
                </p>
                <WaxSeal size="sm" />
              </div>
              <h3 className="mt-3 text-[1.45rem] leading-snug tracking-tight" style={{ ...display, color: 'var(--ink)' }}>
                {l.title}
              </h3>
              {l.description ? (
                <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed" style={{ ...body, color: 'var(--muted)' }}>
                  {l.description}
                </p>
              ) : null}
            </Link>
          ))}
        </section>
      ) : null}
    </main>
  );
}
