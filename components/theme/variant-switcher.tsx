'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useVariant } from './variant-provider';

export function VariantSwitcher(): React.JSX.Element | null {
  const pathname = usePathname();
  const { variant, setVariant } = useVariant();

  if (pathname.startsWith('/write')) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-50 inline-flex items-center rounded-full border p-0.5 shadow-lg opacity-70 transition-opacity hover:opacity-100"
      style={{
        backgroundColor: 'var(--switcher-bg)',
        borderColor: 'var(--border)',
      }}
      role="group"
      aria-label="Demo style switcher"
    >
      <button
        type="button"
        onClick={() => {
          setVariant('midnight');
        }}
        className="rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          backgroundColor: variant === 'midnight' ? 'var(--ink)' : 'transparent',
          color: variant === 'midnight' ? 'var(--bg)' : 'var(--muted)',
        }}
        aria-pressed={variant === 'midnight'}
      >
        01 Midnight
      </button>
      <button
        type="button"
        onClick={() => {
          setVariant('paper');
        }}
        className="rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          backgroundColor: variant === 'paper' ? 'var(--ink)' : 'transparent',
          color: variant === 'paper' ? 'var(--bg)' : 'var(--muted)',
        }}
        aria-pressed={variant === 'paper'}
      >
        02 Letters
      </button>
    </div>
  );
}
