'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';

const LINES = [
  { lang: 'en', name: 'English', short: 'en', text: 'Remember that you must die.' },
  { lang: 'es', name: 'Español', short: 'es', text: 'Recuerda que debes morir.' },
  { lang: 'fr', name: 'Français', short: 'fr', text: 'Souviens-toi que tu dois mourir.' },
  { lang: 'vi', name: 'Tiếng Việt', short: 'vn', text: 'Hãy nhớ rằng bạn phải chết.' },
] as const;

const ROTATE_MS = 3200;

/**
 * The site name opens what it means. The meaning cycles through English,
 * Spanish, French and Vietnamese, each fading into the next in the same spot
 * (so the box never jumps). Rotation can be paused, and starts paused for
 * reduced motion.
 */
export function MementoDefinition(): React.JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!open || paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % LINES.length);
    }, ROTATE_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [open, paused]);

  const show = (): void => {
    setIndex(0);
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setOpen(true);
    dialog.current?.showModal();
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={show}
        className="cursor-pointer whitespace-nowrap text-lg italic tracking-tight hover:underline min-[360px]:text-xl sm:text-2xl"
        style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
      >
        memento-mori
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="definition-title"
        onClose={() => {
          setOpen(false);
        }}
        onClick={(e) => {
          // A click on the backdrop (the dialog itself, outside the card) closes it.
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="memento-dialog m-auto w-[calc(100%-2rem)] max-w-md overflow-visible rounded-3xl border p-0 shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
      >
        <div className="relative px-7 pt-8 pb-6 text-center sm:px-9 sm:pt-10">
          <form method="dialog">
            <button
              type="submit"
              aria-label="Close"
              className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
              style={{ color: 'var(--muted)' }}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </form>

          <p
            className="text-[12px] font-medium uppercase tracking-[0.14em]"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
          >
            Latin
          </p>
          <h2
            id="definition-title"
            className="mt-3 text-4xl italic leading-tight tracking-tight sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            memento mori
          </h2>
          <p className="mt-1 text-[13px]" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
            /məˈmɛn.toʊ ˈmɔː.ri/
          </p>

          <span className="mx-auto my-6 block h-px w-12" style={{ backgroundColor: 'var(--border-strong)' }} aria-hidden="true" />

          <div className="grid" aria-live={paused ? 'polite' : 'off'}>
            {LINES.map((line, i) => {
              const active = i === index;
              return (
                <p
                  key={line.lang}
                  lang={line.lang}
                  aria-hidden={!active}
                  className="[grid-area:1/1] text-xl leading-relaxed transition-[opacity,filter] ease-out sm:text-2xl"
                  style={{
                    fontFamily: 'var(--font-body)',
                    color: 'var(--ink-soft)',
                    opacity: active ? 1 : 0,
                    filter: active ? 'blur(0)' : 'blur(2px)',
                    // The old line fades out first, then the new one fades in.
                    transitionDuration: active ? '600ms' : '300ms',
                    transitionDelay: active ? '250ms' : '0ms',
                  }}
                >
                  {line.text}
                </p>
              );
            })}
          </div>

          <div
            className="mt-8 flex items-center justify-center gap-1 text-[12px] uppercase tracking-wider"
            style={{ fontFamily: 'var(--font-ui)' }}
            role="group"
            aria-label="Language"
          >
            {LINES.map((line, i) => (
              <button
                key={line.lang}
                type="button"
                onClick={() => {
                  setIndex(i);
                  setPaused(true);
                }}
                aria-pressed={i === index}
                aria-label={line.name}
                lang={line.lang}
                className="relative min-h-9 rounded-full px-2.5 transition-colors duration-500 cursor-pointer"
                style={{ color: i === index ? 'var(--ink)' : 'var(--muted)' }}
              >
                {line.short}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2.5 bottom-1 h-px transition-opacity duration-500"
                  style={{ backgroundColor: 'var(--accent-rose)', opacity: i === index ? 1 : 0 }}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPaused((p) => !p);
              }}
              aria-label={paused ? 'Resume changing language' : 'Pause changing language'}
              className="ml-1 inline-flex size-9 items-center justify-center rounded-full transition-colors hover:text-[var(--ink)] cursor-pointer"
              style={{ color: 'var(--muted)' }}
            >
              {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
