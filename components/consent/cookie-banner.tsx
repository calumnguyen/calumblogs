'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';
import { CONSENT_EVENT, readChoice, saveChoice } from '@/lib/consent';

/** Shown until the visitor answers; reopened from the footer. */
export function CookieBanner(): React.JSX.Element | null {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = (): void => {
      // Wait for the human check to be passed before asking anything else.
      const gated = document.documentElement.dataset.gate === 'pending';
      setOpen(!gated && readChoice() === null);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-gate'] });
    window.addEventListener(CONSENT_EVENT, sync);
    return () => {
      observer.disconnect();
      window.removeEventListener(CONSENT_EVENT, sync);
    };
  }, []);

  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Cookies"
      className="fixed inset-x-3 z-[65] mx-auto max-w-lg rounded-2xl border p-4 shadow-2xl sm:p-5"
      style={{
        bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border-strong)',
        fontFamily: 'var(--font-ui)',
      }}
    >
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 size-5 shrink-0" style={{ color: 'var(--accent-amber)' }} aria-hidden="true" />
        <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
          Essential cookies keep you signed in and remember your choices. Accept to also save your reading progress in
          this browser.{' '}
          <Link href="/privacy" className="underline underline-offset-4" style={{ color: 'var(--ink)' }}>
            Details
          </Link>
        </p>
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            saveChoice('essential');
          }}
          className="inline-flex h-10 items-center rounded-full border px-4 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          style={{ borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => {
            saveChoice('all');
          }}
          className="inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
