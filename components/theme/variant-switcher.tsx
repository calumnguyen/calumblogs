'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  CrescentVineIcon,
  SunCanopyIcon,
} from '@/components/botanical/botanical-icons';
import { useScrollHide } from '@/lib/use-scroll-hide';
import { isReadingPostPath } from '@/components/botanical/botanical-atmosphere';
import { useVariant } from './variant-provider';

/** True while a text field has focus on a phone (the keyboard is up). */
function useTyping(): boolean {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const check = (): void => {
      const el = document.activeElement;
      setTyping(
        window.innerWidth < 640 &&
          el instanceof HTMLElement &&
          el.matches('input:not([type=checkbox]):not([type=radio]), textarea, select, [contenteditable="true"]'),
      );
    };
    document.addEventListener('focusin', check);
    document.addEventListener('focusout', check);
    return () => {
      document.removeEventListener('focusin', check);
      document.removeEventListener('focusout', check);
    };
  }, []);
  return typing;
}

export function VariantSwitcher(): React.JSX.Element | null {
  const pathname = usePathname();
  const { variant, setVariant } = useVariant();
  const scrolledAway = useScrollHide();
  const typing = useTyping();
  const tucked = scrolledAway || typing;

  if (
    pathname.startsWith('/write') ||
    pathname === '/preview/window' ||
    isReadingPostPath(pathname)
  ) {
    return null;
  }

  return (
    <div
      className="variant-switcher fixed right-3 sm:right-4 z-50 inline-flex items-center rounded-full border p-0.5 shadow-lg backdrop-blur-md transition-[opacity,transform] duration-300 ease-out"
      style={{
        bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        transform: tucked ? 'translateY(calc(100% + 1.5rem))' : undefined,
        opacity: tucked ? 0 : undefined,
        pointerEvents: tucked ? 'none' : undefined,
        backgroundColor: 'var(--switcher-bg)',
        borderColor: 'var(--border)',
      }}
      role="group"
      aria-label="Color theme"
    >
      <button
        type="button"
        onClick={() => {
          setVariant('midnight');
        }}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 sm:py-1 text-xs font-medium transition-colors cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          backgroundColor: variant === 'midnight' ? 'var(--ink)' : 'transparent',
          color: variant === 'midnight' ? 'var(--bg)' : 'var(--muted)',
        }}
        aria-pressed={variant === 'midnight'}
        title="Dark mode"
      >
        <CrescentVineIcon className="size-4 sm:size-4" aria-hidden="true" />
        <span className="hidden sm:inline">01 Midnight</span>
        <span className="sr-only">Midnight (dark mode)</span>
      </button>
      <button
        type="button"
        onClick={() => {
          setVariant('paper');
        }}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 sm:py-1 text-xs font-medium transition-colors cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          backgroundColor: variant === 'paper' ? 'var(--ink)' : 'transparent',
          color: variant === 'paper' ? 'var(--bg)' : 'var(--muted)',
        }}
        aria-pressed={variant === 'paper'}
        title="Light mode"
      >
        <SunCanopyIcon className="size-4 sm:size-4" aria-hidden="true" />
        <span className="hidden sm:inline">02 Letters</span>
        <span className="sr-only">Letters (light mode)</span>
      </button>
    </div>
  );
}
