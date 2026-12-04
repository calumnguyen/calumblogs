'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CONSENT_EVENT, readChoice } from '@/lib/consent';

const SEEN_KEY = 'calum-corner-tips-seen';

interface Tip {
  /** Which corner control to point at. */
  selector: string;
  side: 'left' | 'right';
  title: string;
  text: string;
}

const TIPS: Tip[] = [
  {
    selector: '[aria-label="Botanical atmosphere controls"]',
    side: 'left',
    title: 'Plants and sound',
    text: 'Use Pause plants to stop the animation. Open Sounds to mix layers, then use Mute to silence the mix.',
  },
  {
    selector: '.variant-switcher',
    side: 'right',
    title: 'Dark or light',
    text: 'Moon is Midnight (dark), sun is Letters (light).',
  },
];

interface Placed extends Tip {
  bottom: number;
}

function seen(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true; // Storage blocked: don't nag every page.
  }
}

/**
 * First visit only: a short note above each corner control saying what it
 * does. Waits for the human check and the cookie choice, then never returns.
 */
export function CornerHints(): React.JSX.Element | null {
  const [tips, setTips] = useState<Placed[]>([]);

  const place = useCallback((): void => {
    if (seen() || readChoice() === null || document.documentElement.dataset.gate === 'pending') {
      setTips([]);
      return;
    }
    const found: Placed[] = [];
    for (const tip of TIPS) {
      const el = document.querySelector(tip.selector);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      found.push({ ...tip, bottom: window.innerHeight - r.top + 10 });
    }
    setTips(found);
  }, []);

  useEffect(() => {
    // Let the page (and the corner controls) settle first.
    const t = window.setTimeout(place, 900);
    window.addEventListener(CONSENT_EVENT, place);
    window.addEventListener('resize', place);
    const observer = new MutationObserver(place);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-gate'] });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(CONSENT_EVENT, place);
      window.removeEventListener('resize', place);
      observer.disconnect();
    };
  }, [place]);

  const dismiss = useCallback((): void => {
    try {
      window.localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // ignore
    }
    setTips([]);
  }, []);

  useEffect(() => {
    if (tips.length === 0) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') dismiss();
    };
    // Once they start reading (and the corner controls tuck away), the tips
    // have done their job: count them as seen rather than float over text.
    const startY = window.scrollY;
    const onScroll = (): void => {
      if (Math.abs(window.scrollY - startY) > 240) dismiss();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [tips.length, dismiss]);

  if (tips.length === 0) return null;

  return (
    <div role="region" aria-label="Tips" aria-live="polite">
      {tips.map((tip, i) => (
        <div
          key={tip.selector}
          className="fixed z-[60] w-[min(15rem,calc(50vw-1rem))] rounded-xl border p-3 shadow-xl"
          style={{
            bottom: tip.bottom,
            [tip.side]: '0.75rem',
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--border-strong)',
            fontFamily: 'var(--font-ui)',
          }}
        >
          <p className="text-[13px] font-medium" style={{ color: 'var(--ink)' }}>
            {tip.title}
          </p>
          <p className="mt-1 text-[12.5px] leading-snug" style={{ color: 'var(--ink-soft)' }}>
            {tip.text}
          </p>
          {i === tips.length - 1 ? (
            <button
              type="button"
              onClick={dismiss}
              className="mt-2.5 inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              Got it
            </button>
          ) : null}
          {/* Little pointer down toward the control. */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 size-3 rotate-45 border-b border-r"
            style={{
              [tip.side]: '1.5rem',
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border-strong)',
            }}
          />
        </div>
      ))}
    </div>
  );
}
