'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useScrollHide } from '@/lib/use-scroll-hide';
import { useVariant } from '@/components/theme/variant-provider';
import { AmbientCanopy } from './ambient-canopy';
import { ClimbingVineScroll } from './climbing-vine-scroll';
import { AudioBreezeIcon, ScrollVineIcon } from './botanical-icons';
import { SmoothScroll } from './smooth-scroll';
import { useNatureAmbience } from './use-nature-ambience';

/** True while a text field has focus on a phone (the keyboard is up). */
function useTyping(): boolean {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const check = (): void => {
      const el = document.activeElement;
      setTyping(
        window.innerWidth < 640 &&
          el instanceof HTMLElement &&
          el.matches(
            'input:not([type=checkbox]):not([type=radio]), textarea, select, [contenteditable="true"]',
          ),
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

export function isReadingPostPath(pathname: string): boolean {
  return (
    (pathname.startsWith('/blogs/') && pathname !== '/blogs') ||
    (pathname.startsWith('/work/case-studies/') &&
      pathname !== '/work/case-studies')
  );
}

/**
 * Global botanical atmosphere: smooth scroll, per-route botanical scenes,
 * pure-black reading mode inside individual posts, and bottom-left controls.
 */
export function BotanicalAtmosphere(): React.JSX.Element | null {
  const pathname = usePathname();
  const { variant } = useVariant();
  const [paused, setPaused] = useState(false);
  const scrolledAway = useScrollHide();
  const typing = useTyping();
  const tucked = scrolledAway || typing;
  const isReadingPost = isReadingPostPath(pathname);
  const { playing: breezeOn, toggle: toggleBreeze } = useNatureAmbience(
    isReadingPost ? 'midnight' : variant,
  );

  useEffect(() => {
    if (isReadingPost) {
      document.documentElement.dataset.readingMode = 'true';
    } else {
      delete document.documentElement.dataset.readingMode;
    }
    return () => {
      delete document.documentElement.dataset.readingMode;
    };
  }, [isReadingPost]);

  useEffect(() => {
    if (paused) {
      document.documentElement.dataset.botanicalPaused = 'true';
    } else {
      delete document.documentElement.dataset.botanicalPaused;
    }
    return () => {
      delete document.documentElement.dataset.botanicalPaused;
    };
  }, [paused]);

  if (pathname.startsWith('/write')) {
    return null;
  }

  return (
    <>
      <SmoothScroll />
      {isReadingPost ? null : (
        <>
          <AmbientCanopy paused={paused} />
          <ClimbingVineScroll paused={paused} />
        </>
      )}

      <div
        className="fixed left-3 sm:left-4 z-50 inline-flex items-center rounded-full border p-0.5 shadow-lg backdrop-blur-md transition-[opacity,transform] duration-300 ease-out"
        style={{
          bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          transform: tucked ? 'translateY(calc(100% + 1.5rem))' : undefined,
          opacity: tucked ? 0 : undefined,
          pointerEvents: tucked ? 'none' : undefined,
          backgroundColor: 'var(--switcher-bg)',
          borderColor: 'var(--border)',
        }}
        role="group"
        aria-label="Botanical atmosphere controls"
      >
        {isReadingPost ? null : (
          <>
            <button
              type="button"
              onClick={() => {
                setPaused((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 sm:py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
              style={{
                fontFamily: 'var(--font-ui)',
                color: paused ? 'var(--muted)' : 'var(--ink-soft)',
              }}
              title={paused ? 'Play ambient botanical motion' : 'Pause ambient botanical motion'}
              aria-label={paused ? 'Play ambient motion' : 'Pause ambient motion'}
            >
              <ScrollVineIcon
                className="size-3.5 shrink-0"
                style={{ opacity: paused ? 0.55 : 1 }}
              />
              <span className="hidden sm:inline">
                {paused ? 'Play flora' : 'Pause flora'}
              </span>
            </button>

            <span
              className="h-3.5 w-px"
              style={{ backgroundColor: 'var(--border)' }}
              aria-hidden="true"
            />
          </>
        )}

        <button
          type="button"
          onClick={toggleBreeze}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 sm:py-1 text-xs font-medium transition-colors cursor-pointer"
          style={{
            fontFamily: 'var(--font-ui)',
            backgroundColor: breezeOn ? 'var(--accent-soft)' : 'transparent',
            color: breezeOn ? 'var(--ink)' : 'var(--muted)',
          }}
          title={
            breezeOn
              ? 'Mute canopy breeze & soft rain'
              : 'Play canopy breeze & soft rain'
          }
          aria-label={breezeOn ? 'Mute canopy breeze' : 'Play canopy breeze'}
        >
          <AudioBreezeIcon
            className="size-3.5 shrink-0"
            style={{ opacity: breezeOn ? 1 : 0.65 }}
          />
          <span className="hidden sm:inline">
            {breezeOn ? 'Mute breeze' : 'Breeze'}
          </span>
        </button>
      </div>
    </>
  );
}
