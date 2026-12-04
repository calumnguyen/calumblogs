'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Pause, Play, ShieldCheck } from 'lucide-react';
import { useDialogFocus } from '@/lib/use-dialog-focus';

export const HUMAN_CHECK_KEY = 'calum-human-check';

/**
 * Inline <head> script: first-time visitors get <html data-gate="pending">
 * so the site stays hidden until they pass (no content flash).
 */
export const HUMAN_CHECK_BOOT_SCRIPT = `(function(){try{if(window.localStorage.getItem('${HUMAN_CHECK_KEY}')!=='passed'){document.documentElement.dataset.gate='pending';}}catch(e){document.documentElement.dataset.gate='pending';}})();`;

interface Choice {
  id: string;
  ok: boolean;
  label: string;
  art: React.ReactNode;
}

function PalestineFlag(): React.JSX.Element {
  return (
    <svg viewBox="0 0 60 40" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="60" height="13.34" fill="#000" />
      <rect y="13.33" width="60" height="13.34" fill="#fff" />
      <rect y="26.66" width="60" height="13.34" fill="#149954" />
      <path d="M0 0 L26 20 L0 40 Z" fill="#E4312B" />
    </svg>
  );
}

function IsraelFlag(): React.JSX.Element {
  return (
    <svg viewBox="0 0 60 40" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="60" height="40" fill="#fff" />
      <rect y="4.5" width="60" height="5.5" fill="#0038b8" />
      <rect y="30" width="60" height="5.5" fill="#0038b8" />
      <g fill="none" stroke="#0038b8" strokeWidth="1.6">
        <path d="M30 12.5 L37 24.5 L23 24.5 Z" />
        <path d="M30 27.5 L23 15.5 L37 15.5 Z" />
      </g>
    </svg>
  );
}

/**
 * The ICE sticker: official DHS seal (public domain, Wikimedia Commons
 * "Seal of the United States Department of Homeland Security.svg") above a
 * bold serif "ICE".
 */
function IceBadge({ crossed }: { crossed: boolean }): React.JSX.Element {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-0.5 bg-white">
      <Image
        src="/gate/dhs-seal.svg"
        alt=""
        width={247}
        height={247}
        className="h-[62%] w-auto"
        priority
      />
      <span
        className="text-[2.1rem] font-bold leading-none tracking-[0.02em]"
        style={{ fontFamily: "'Times New Roman', Times, serif", color: '#1a5694' }}
      >
        ICE
      </span>
      {crossed ? (
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <circle cx="50" cy="50" r="44" fill="none" stroke="#e11d2a" strokeWidth="7" />
          <path d="M19 19 L81 81" stroke="#e11d2a" strokeWidth="7" strokeLinecap="round" />
        </svg>
      ) : null}
    </div>
  );
}

const QUESTIONS: { prompt: string; choices: Choice[] }[] = [
  {
    prompt: 'Pick the one you support',
    choices: [
      { id: 'ps', ok: true, label: 'Palestine', art: <PalestineFlag /> },
      { id: 'il', ok: false, label: 'Israel', art: <IsraelFlag /> },
    ],
  },
  {
    prompt: 'Pick the one you support',
    choices: [
      { id: 'ice', ok: false, label: 'ICE', art: <IceBadge crossed={false} /> },
      { id: 'no-ice', ok: true, label: 'Abolish ICE', art: <IceBadge crossed /> },
    ],
  },
];

interface DeniedCopy {
  lang: string;
  name: string;
  code: string;
  title: string;
  reason: string;
  aside: string;
}

/** Shown in this order, one language every few seconds. */
const DENIED: DeniedCopy[] = [
  {
    lang: 'en',
    name: 'English',
    code: 'Error 403 · Access denied',
    title: 'You can’t access this site.',
    reason: 'We suspect you’re a bot.',
    aside: 'And if you’re not, we have nothing to talk about.',
  },
  {
    lang: 'es',
    name: 'Español',
    code: 'Error 403 · Acceso denegado',
    title: 'No puedes acceder a este sitio.',
    reason: 'Sospechamos que eres un bot.',
    aside: 'Y si no lo eres, no tenemos nada de qué hablar.',
  },
  {
    lang: 'fr',
    name: 'Français',
    code: 'Erreur 403 · Accès refusé',
    title: 'Vous ne pouvez pas accéder à ce site.',
    reason: 'Nous pensons que vous êtes un robot.',
    aside: 'Et si vous n’en êtes pas un, nous n’avons rien à nous dire.',
  },
  {
    lang: 'vi',
    name: 'Tiếng Việt',
    code: 'Lỗi 403 · Truy cập bị từ chối',
    title: 'Bạn không thể truy cập trang này.',
    reason: 'Chúng tôi nghi ngờ bạn là bot.',
    aside: 'Còn nếu không phải, thì chúng ta chẳng có gì để nói với nhau.',
  },
];

const DENIED_ROTATE_MS = 4500;

/**
 * The 403 screen. Cycles English → Spanish → French → Vietnamese. Every
 * language sits in the same grid cell so the box never jumps in height.
 */
function DeniedNotice(): React.JSX.Element {
  const [index, setIndex] = useState(0);
  // Auto-rotation can be paused (WCAG 2.2.2) and starts paused for
  // visitors who asked their device to reduce motion.
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % DENIED.length);
    }, DENIED_ROTATE_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [paused]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md text-center"
    >
      <div className="grid">
        {DENIED.map((copy, i) => {
          const active = i === index;
          return (
            <div
              key={copy.lang}
              lang={copy.lang}
              aria-hidden={!active}
              className="space-y-5 [grid-area:1/1] transition-opacity ease-out"
              style={{
                opacity: active ? 1 : 0,
                // Old language fades out first, then the new one fades in.
                transitionDuration: active ? '500ms' : '300ms',
                transitionDelay: active ? '300ms' : '0ms',
              }}
            >
              <p
                className="text-[13px] font-medium tracking-wide uppercase"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
              >
                {copy.code}
              </p>
              <h1
                id={active ? 'human-check-title' : undefined}
                className="text-3xl sm:text-4xl font-normal tracking-tight leading-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                {copy.title}
              </h1>
              <p
                className="text-base sm:text-lg leading-relaxed"
                style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
              >
                {copy.reason}
              </p>
              <p
                className="text-base sm:text-lg italic leading-relaxed"
                style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
              >
                {copy.aside}
              </p>
            </div>
          );
        })}
      </div>

      <div
        className="mt-10 flex items-center justify-center gap-1 text-[12px] uppercase tracking-wider"
        style={{ fontFamily: 'var(--font-ui)' }}
        role="group"
        aria-label="Language"
      >
        {DENIED.map((copy, i) => (
          <button
            key={copy.lang}
            type="button"
            onClick={() => {
              setIndex(i);
              setPaused(true);
            }}
            aria-pressed={i === index}
            aria-label={copy.name}
            lang={copy.lang}
            className="rounded px-2 py-1.5 transition-colors duration-500 cursor-pointer"
            style={{ color: i === index ? 'var(--ink)' : 'var(--muted)' }}
          >
            {copy.lang}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setPaused((p) => !p);
          }}
          aria-label={paused ? 'Resume changing language' : 'Pause changing language'}
          className="ml-1 inline-flex size-8 items-center justify-center rounded-full transition-colors hover:text-[var(--ink)] cursor-pointer"
          style={{ color: 'var(--muted)' }}
        >
          {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
        </button>
      </div>
    </motion.div>
  );
}

function shuffle<T>(list: T[]): T[] {
  return [...list].sort(() => Math.random() - 0.5);
}

/**
 * "Prove you are human." New visitors answer two questions before entering.
 * A wrong answer shows the denied screen until they refresh and pass.
 */
export function HumanCheck(): React.JSX.Element | null {
  const [state, setState] = useState<'unknown' | 'asking' | 'denied' | 'passed'>(
    'unknown',
  );
  const [step, setStep] = useState(0);
  const [order, setOrder] = useState<Choice[][]>(() => QUESTIONS.map((q) => q.choices));
  const [checking, setChecking] = useState<string | null>(null);
  // A gate, not a popup: focus moves in and stays, and Esc doesn't dismiss it.
  const dialogRef = useDialogFocus<HTMLDivElement>(state === 'asking' || state === 'denied');

  useEffect(() => {
    let passed = false;
    try {
      passed = window.localStorage.getItem(HUMAN_CHECK_KEY) === 'passed';
    } catch {
      // storage blocked → ask every time
    }
    // Reading localStorage after hydration is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(passed ? 'passed' : 'asking');
    setOrder(QUESTIONS.map((q) => shuffle(q.choices)));
  }, []);

  // Lock page scroll while the check is up.
  useEffect(() => {
    if (state !== 'asking' && state !== 'denied') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [state]);

  if (state === 'unknown' || state === 'passed') return null;

  const pick = (choice: Choice): void => {
    if (checking) return;
    setChecking(choice.id);
    // A beat of fake "verifying…" for the captcha feel.
    window.setTimeout(() => {
      setChecking(null);
      if (!choice.ok) {
        setState('denied');
        return;
      }
      if (step + 1 < QUESTIONS.length) {
        setStep(step + 1);
        return;
      }
      try {
        window.localStorage.setItem(HUMAN_CHECK_KEY, 'passed');
      } catch {
        // ignore
      }
      delete document.documentElement.dataset.gate;
      setState('passed');
    }, 550);
  };

  const question = QUESTIONS[step];
  const choices = order[step] ?? question?.choices ?? [];

  return (
    <div
      ref={dialogRef}
      className="human-check fixed inset-0 z-[100] flex items-center justify-center p-5"
      style={{ backgroundColor: 'var(--bg)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="human-check-title"
    >
      {state === 'denied' ? <DeniedNotice /> : (
        <div
          className="w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)' }}
        >
          <div
            className="flex items-center justify-between border-b px-6 py-4"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-5" style={{ color: 'var(--accent)' }} />
              <h1
                id="human-check-title"
                className="text-[15px] font-medium"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}
              >
                Prove you are human
              </h1>
            </div>
            <span
              className="text-[12px] tabular-nums"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              {step + 1} / {QUESTIONS.length}
            </span>
          </div>

          <div className="px-6 sm:px-8 py-7">
            <p
              className="mb-5 text-center text-sm"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
            >
              {question?.prompt}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-2 gap-6 sm:gap-10"
              >
                {choices.map((c) => {
                  const selected = checking === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        pick(c);
                      }}
                      disabled={checking !== null}
                      aria-label={c.label}
                      className="flex flex-col overflow-hidden rounded-xl border text-left transition-colors duration-200 enabled:hover:border-[var(--border-strong)] disabled:cursor-wait cursor-pointer"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        boxShadow: selected ? '0 0 0 3px var(--accent-soft)' : undefined,
                        opacity: checking && !selected ? 0.45 : 1,
                      }}
                    >
                      <span className="relative block h-36 overflow-hidden">
                        {c.art}
                      </span>
                      <span
                        className="flex items-center justify-between gap-2 border-t px-3.5 py-2.5"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <span
                          className="text-[13px] font-medium"
                          style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}
                        >
                          {c.label}
                        </span>
                        <span
                          className="flex size-[18px] items-center justify-center rounded-full border transition-colors"
                          style={{
                            borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
                            backgroundColor: selected ? 'var(--accent)' : 'transparent',
                            color: 'var(--bg)',
                          }}
                          aria-hidden="true"
                        >
                          {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="px-6 pb-4 text-center text-xs leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-ui)' }}>
            After you pass, this browser can remember your result if its settings allow local storage.
          </p>

          <div
            className="flex items-center justify-between border-t px-6 py-3 text-[12px]"
            style={{
              borderColor: 'var(--border)',
              fontFamily: 'var(--font-ui)',
              color: 'var(--muted)',
            }}
          >
            <span>{checking ? 'Verifying…' : 'Human verification'}</span>
            <span>memento-mori</span>
          </div>
        </div>
      )}
    </div>
  );
}
