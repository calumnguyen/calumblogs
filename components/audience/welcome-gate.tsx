'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  BriefcaseFernIcon,
  MailPetalIcon,
  PressedFlowerIcon,
  ReadingLampIcon,
  VerseSprigIcon,
} from '@/components/botanical/botanical-icons';
import { VineDivider } from '@/components/botanical/botanical-dividers';
import { AUDIENCE_OPTIONS, type Audience, type QuoteLine } from '@/lib/audience';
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

const LOOK: Record<
  Audience,
  { icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>; tint: string }
> = {
  recruiter: { icon: BriefcaseFernIcon, tint: 'var(--accent-amber)' },
  reader: { icon: ReadingLampIcon, tint: 'var(--accent-rose)' },
  contact: { icon: MailPetalIcon, tint: 'var(--accent)' },
  activism: { icon: VerseSprigIcon, tint: 'var(--accent-rose)' },
  hobbies: { icon: PressedFlowerIcon, tint: 'var(--accent-amber)' },
};

const soft = (color: string, pct: number): string =>
  `color-mix(in srgb, ${color} ${String(pct)}%, transparent)`;

interface WelcomeGateProps {
  onChoose: (audience: Audience) => void;
  quotes?: QuoteLine[];
}

/** The first thing a new visitor sees: one line of writing, one question. */
export function WelcomeGate({ onChoose, quotes }: WelcomeGateProps): React.JSX.Element {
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


  return (
    <main className="audience-gate mx-auto flex min-h-[calc(100svh-4.5rem)] w-full max-w-3xl flex-col justify-center px-2.5 sm:px-6 py-4 sm:py-10">
      <div className="editorial-folio rounded-2xl px-5 py-7 sm:px-10 sm:py-10">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: clock ? 1 : 0 }}
        transition={{ duration: 0.6 }}
        className="mb-4 sm:mb-8 text-center text-[13px]"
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

      <RotatingQuote size="lg" quotes={quotes} />

      <VineDivider variant="sprig" className="hidden sm:flex mt-6 opacity-75" />

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 sm:mt-12"
        aria-labelledby="who-heading"
      >
        <div className="mb-4 sm:mb-5 flex items-center gap-4">
          <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
          <h1
            id="who-heading"
            className="text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
          >
            Before you come in, what brings you here?
          </h1>
          <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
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
                className="welcome-card group relative flex items-center sm:last:odd:col-span-2 gap-3.5 overflow-hidden rounded-2xl border px-4 py-3.5 text-left sm:flex-col sm:items-stretch sm:gap-0 sm:p-5 transition-colors duration-300 cursor-pointer"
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
                    className="flex size-10 sm:size-11 items-center justify-center rounded-xl"
                    style={{ backgroundColor: soft(tint, 14), color: tint }}
                  >
                    <Icon className="size-8 sm:size-9" aria-hidden={true} />
                  </span>
                </span>

                <span className="relative min-w-0 flex-1 sm:mt-5 sm:flex-none">
                  <span
                    className="block text-[1rem] sm:text-[1.2rem] leading-snug tracking-tight"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  >
                    {opt.answer}
                  </span>
                  <span
                    className="mt-0.5 sm:mt-1.5 block text-[12.5px] sm:text-[13px] leading-snug sm:leading-relaxed"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                  >
                    {opt.hint}
                  </span>
                </span>

                <ArrowRight
                  className="relative size-4 shrink-0 sm:hidden"
                  style={{ color: 'var(--muted)' }}
                  aria-hidden="true"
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
                  <span aria-hidden="true" className="welcome-arrow flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300">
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
          You can change this anytime from the top bar.
        </p>
      </motion.section>
      </div>
    </main>
  );
}
