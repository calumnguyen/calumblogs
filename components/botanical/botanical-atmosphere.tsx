'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useVariant } from '@/components/theme/variant-provider';
import { AmbientCanopy } from './ambient-canopy';
import { ClimbingVineScroll } from './climbing-vine-scroll';
import { AudioBreezeIcon, ScrollVineIcon } from './botanical-icons';
import { SmoothScroll } from './smooth-scroll';
import { Volume2, VolumeX } from 'lucide-react';
import { useNatureAmbience } from './use-nature-ambience';
import { SoundMixer } from './sound-mixer';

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
  const typing = useTyping();
  const isReadingPost = isReadingPostPath(pathname);
  const showPlants = !isReadingPost && pathname !== '/activism' && pathname !== '/support';
  const [mixerOpen, setMixerOpen] = useState(false);
  // The pill stays put while scrolling; it only steps aside while typing
  // (so it never covers a text field), and never while the mixer is open.
  const tucked = !mixerOpen && typing;
  const pillRef = useRef<HTMLDivElement>(null);
  const ambience = useNatureAmbience(isReadingPost ? 'midnight' : variant);
  const { on, muted, toggleMute } = ambience;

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
      {showPlants ? (
        <>
          <AmbientCanopy paused={paused} />
          <ClimbingVineScroll paused={paused} />
        </>
      ) : null}

      <div
        ref={pillRef}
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
        {showPlants ? (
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
              aria-label={paused ? 'Play plants' : 'Pause plants'}
            >
              <ScrollVineIcon
                className="size-3.5 shrink-0"
                style={{ opacity: paused ? 0.55 : 1 }}
              />
              <span className="text-xs">
                {paused ? 'Play plants' : 'Pause plants'}
              </span>
            </button>

            <span
              className="h-3.5 w-px"
              style={{ backgroundColor: 'var(--border)' }}
              aria-hidden="true"
            />
          </>
        ) : null}

        <button
          type="button"
          aria-expanded={mixerOpen}
          aria-controls="ambient-mixer"
          onClick={() => {
            setMixerOpen(!mixerOpen);
          }}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 sm:py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
        >
          <AudioBreezeIcon className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Sounds</span>
          {on.length > 0 ? (
            <span
              className="min-w-4 rounded-full px-1 text-center text-[10px] leading-4 tabular-nums"
              style={{ backgroundColor: muted ? 'var(--border-strong)' : 'var(--accent-rose)', color: 'var(--bg)' }}
            >
              {on.length}
              <span className="sr-only"> playing</span>
            </span>
          ) : null}
        </button>
        {on.length > 0 ? (
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-2 sm:py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? <VolumeX className="size-3.5" aria-hidden="true" /> : <Volume2 className="size-3.5" aria-hidden="true" />}
          </button>
        ) : null}
        {mixerOpen ? (
          <SoundMixer
            ambience={ambience}
            anchorRef={pillRef}
            onClose={() => {
              setMixerOpen(false);
            }}
          />
        ) : null}
      </div>
    </>
  );
}
