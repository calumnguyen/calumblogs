'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronDown } from 'lucide-react';
import { AUDIENCE_HOME, AUDIENCE_OPTIONS, audienceOption } from '@/lib/audience';
import { useAudience } from './audience-provider';

/** "Here as: Reader ▾" — lets visitors re-pick their path from anywhere. */
export function AudienceSwitch(): React.JSX.Element | null {
  const { audience, setAudience } = useAudience();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!audience) return null;

  const current = audienceOption(audience);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
        }}
        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          borderColor: 'var(--border)',
          color: 'var(--ink-soft)',
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        title="Change what you see"
      >
        <span style={{ color: 'var(--muted)' }} className="hidden sm:inline">
          Here as
        </span>
        <span>{current.short}</span>
        <ChevronDown className="size-3" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-72 rounded-md border p-1.5 shadow-xl z-50"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
            fontFamily: 'var(--font-ui)',
          }}
        >
          <p className="px-2.5 pt-1.5 pb-2 text-[12px]" style={{ color: 'var(--muted)' }}>
            What brings you here?
          </p>
          {AUDIENCE_OPTIONS.map((opt) => {
            const active = opt.id === audience;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setOpen(false);
                  setAudience(opt.id);
                  const home = AUDIENCE_HOME[opt.id];
                  // `/` decides server-side from the cookie; a client
                  // navigation could reuse a redirect prefetched under the
                  // old choice, so load it fresh.
                  if (home === '/') window.location.assign('/');
                  else router.push(home);
                }}
                className="flex w-full items-start gap-2.5 rounded px-2.5 py-2 text-left transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
              >
                <span className="mt-0.5 size-3.5 shrink-0" style={{ color: 'var(--accent-rose)' }}>
                  {active ? <Check className="size-3.5" /> : null}
                </span>
                <span>
                  <span className="block text-[13px]" style={{ color: 'var(--ink)' }}>
                    {opt.answer}
                  </span>
                  <span className="block text-[12px]" style={{ color: 'var(--muted)' }}>
                    {opt.hint}
                  </span>
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setAudience(null);
              window.location.assign('/');
            }}
            className="mt-1 w-full border-t px-2.5 pt-2 pb-1 text-left text-[12px] hover:text-[var(--ink)] cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            ↺ Show the welcome again
          </button>
        </div>
      ) : null}
    </div>
  );
}
