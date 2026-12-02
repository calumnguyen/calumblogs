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
  const [panelLayout, setPanelLayout] = useState<{ left?: number; width?: number; maxHeight: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!panelLayout) return;
    const onDown = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) setPanelLayout(null);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setPanelLayout(null);
        triggerRef.current?.focus();
      }
    };
    const onScroll = (): void => {
      if (panelLayout.left !== undefined) setPanelLayout(null);
    };
    const onResize = (): void => { setPanelLayout(null); };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [panelLayout]);

  if (!audience) return null;

  const current = audienceOption(audience);

  return (
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mobile = window.innerWidth < 640;
          setPanelLayout(panelLayout ? null : {
            left: mobile ? 16 - rect.left : undefined,
            width: mobile ? window.innerWidth - 32 : undefined,
            maxHeight: Math.max(0, window.innerHeight - rect.bottom - 20),
          });
        }}
        className="relative inline-flex items-center gap-1 sm:gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 text-xs before:absolute before:-inset-y-2 before:-inset-x-1 before:content-[''] font-medium transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          borderColor: 'var(--border)',
          color: 'var(--ink-soft)',
        }}
        aria-expanded={Boolean(panelLayout)}
        aria-controls="audience-panel"
        aria-label={`Here as ${current.short}. Change what you see`}
      >
        <span style={{ color: 'var(--muted)' }} className="hidden sm:inline" aria-hidden="true">
          Here as
        </span>
        <span>{current.short}</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </button>

      {panelLayout ? (
        <div
          id="audience-panel"
          role="group"
          aria-label="What brings you here?"
          className="absolute top-full z-50 mt-2 overflow-y-auto overscroll-contain rounded-xl border p-1.5 shadow-xl sm:right-0 sm:w-72 sm:rounded-md"
          style={{
            ...panelLayout,
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
            fontFamily: 'var(--font-ui)',
          }}
        >
          <p className="px-2.5 pt-1.5 pb-2 text-[12px]" style={{ color: 'var(--muted)' }} aria-hidden="true">
            What brings you here?
          </p>
          {AUDIENCE_OPTIONS.map((opt) => {
            const active = opt.id === audience;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPanelLayout(null);
                  setAudience(opt.id);
                  const home = AUDIENCE_HOME[opt.id];
                  // `/` decides server-side from the cookie; a client
                  // navigation could reuse a redirect prefetched under the
                  // old choice, so load it fresh.
                  if (home === '/') window.location.assign('/');
                  else router.push(home);
                }}
                className="flex w-full items-start gap-2.5 rounded px-2.5 py-2.5 sm:py-2 text-left transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
              >
                <span className="mt-0.5 size-3.5 shrink-0" style={{ color: 'var(--accent-rose)' }} aria-hidden="true">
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
              setPanelLayout(null);
              setAudience(null);
              window.location.assign('/');
            }}
            className="mt-1 w-full border-t px-2.5 pt-3 pb-2 sm:pt-2 sm:pb-1 text-left text-[13px] sm:text-[12px] hover:text-[var(--ink)] cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            ↺ Show the welcome again
          </button>
        </div>
      ) : null}
    </div>
  );
}
