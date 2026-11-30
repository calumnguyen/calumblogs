'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  LayoutGrid,
  Send,
  type LucideIcon,
} from 'lucide-react';
import { AUDIENCE_OPTIONS, type Audience } from '@/lib/audience';
import { RotatingQuote } from './rotating-quote';

function greeting(hour: number): string {
  if (hour < 5) return 'Up late too?';
  if (hour < 12) return 'Good morning.';
  if (hour < 18) return 'Good afternoon.';
  return 'Good evening.';
}

function saigonTime(): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());
}

const LOOK: Record<Audience, { icon: LucideIcon; tint: string }> = {
  recruiter: { icon: BriefcaseBusiness, tint: 'var(--accent-amber)' },
  reader: { icon: BookOpen, tint: 'var(--accent-rose)' },
  contact: { icon: Send, tint: 'var(--accent)' },
  all: { icon: LayoutGrid, tint: 'var(--ink-soft)' },
};

const soft = (color: string, pct: number): string =>
  `color-mix(in srgb, ${color} ${String(pct)}%, transparent)`;

interface WelcomeGateProps {
  onChoose: (audience: Audience) => void;
}

/** The first thing a new visitor sees: one line of writing, one question. */
export function WelcomeGate({ onChoose }: WelcomeGateProps): React.JSX.Element {
  const [clock, setClock] = useState<{ hello: string; saigon: string } | null>(
    null,
  );

  useEffect(() => {
    const tick = (): void => {
      setClock({ hello: greeting(new Date().getHours()), saigon: saigonTime() });
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearInterval(id);
    };
  }, []);

  // Keys 1–4 pick an option.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Not while the human check or a dialog is on top.
      if (document.documentElement.dataset.gate === 'pending') return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, [contenteditable="true"]')) return;
      const opt = AUDIENCE_OPTIONS[Number(e.key) - 1];
      if (opt) onChoose(opt.id);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [onChoose]);

  return (
    <main className="audience-gate mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-3xl flex-col justify-center px-5 sm:px-10 py-12">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: clock ? 1 : 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8 text-center text-[13px]"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
      >
        {clock ? (
          <>
            {clock.hello} It&apos;s{' '}
            <span className="tabular-nums" style={{ color: 'var(--ink-soft)' }}>
              {clock.saigon}
            </span>{' '}
            in Saigon.
          </>
        ) : (
          ' '
        )}
      </motion.p>

      <RotatingQuote size="lg" />

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mt-12"
        aria-labelledby="who-heading"
      >
        <div className="mb-5 flex items-center gap-4">
          <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
          <h2
            id="who-heading"
            className="text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
          >
            Before you come in — what brings you here?
          </h2>
          <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {AUDIENCE_OPTIONS.map((opt, i) => {
            const { icon: Icon, tint } = LOOK[opt.id];
            return (
              <motion.button
                key={opt.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.45 + i * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => {
                  onChoose(opt.id);
                }}
                className="welcome-card group relative flex items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left sm:flex-col sm:items-stretch sm:gap-0 sm:p-5 transition-colors duration-300 cursor-pointer focus-visible:outline-none"
                style={
                  {
                    '--tint': tint,
                    '--tint-soft': soft(tint, 9),
                    '--tint-line': soft(tint, 55),
                    backgroundColor: 'var(--surface)',
                  } as React.CSSProperties
                }
              >
                {/* Soft glow that fades in on hover/focus. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{
                    background:
                      'radial-gradient(120% 90% at 0% 0%, var(--tint-soft), transparent 65%)',
                  }}
                />

                <span className="relative flex shrink-0 items-start justify-between">
                  <span
                    className="flex size-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: soft(tint, 14), color: tint }}
                  >
                    <Icon className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <kbd
                    className="hidden sm:inline-flex h-6 min-w-6 items-center justify-center rounded-md border px-1.5 text-[11px] tabular-nums"
                    style={{
                      fontFamily: 'var(--font-ui)',
                      borderColor: 'var(--border)',
                      color: 'var(--muted)',
                    }}
                  >
                    {i + 1}
                  </kbd>
                </span>

                <span className="relative min-w-0 flex-1 sm:mt-5 sm:flex-none">
                  <span
                    className="block text-[1.05rem] sm:text-[1.2rem] leading-snug tracking-tight"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  >
                    {opt.answer}
                  </span>
                  <span
                    className="mt-1 sm:mt-1.5 block text-[12.5px] sm:text-[13px] leading-relaxed"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                  >
                    {opt.hint}
                  </span>
                </span>

                <ArrowRight
                  className="relative size-4 shrink-0 sm:hidden"
                  style={{ color: 'var(--muted)' }}
                />

                <span className="relative mt-auto hidden items-end justify-between gap-3 pt-5 sm:flex">
                  <span className="flex flex-wrap gap-1.5">
                    {opt.peek.map((p) => (
                      <span
                        key={p}
                        className="rounded-full border px-2.5 py-0.5 text-[11px]"
                        style={{
                          fontFamily: 'var(--font-ui)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink-soft)',
                        }}
                      >
                        {p}
                      </span>
                    ))}
                  </span>
                  <span
                    className="welcome-arrow flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 group-hover:border-transparent"
                    style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
                  >
                    <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        <p
          className="mt-6 text-center text-[12px]"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
        >
          You can change this anytime from the top bar
          <span className="hidden sm:inline"> · or press 1–4</span>.
        </p>
      </motion.section>
    </main>
  );
}
