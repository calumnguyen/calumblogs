'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useScrollHide } from '@/lib/use-scroll-hide';
import { useVariant } from '@/components/theme/variant-provider';
import { AmbientCanopy } from './ambient-canopy';
import { ClimbingVineScroll } from './climbing-vine-scroll';
import { AudioBreezeIcon, ScrollVineIcon } from './botanical-icons';
import { SmoothScroll } from './smooth-scroll';
import { AMBIENCE_LAYERS } from './ambience-engine';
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
  const showPlants = !isReadingPost && pathname !== '/activism' && pathname !== '/support';
  const [mixerOpen, setMixerOpen] = useState(false);
  const { selected, muted, select, toggleMute } = useNatureAmbience(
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
      {showPlants ? (
        <>
          <AmbientCanopy paused={paused} />
          <ClimbingVineScroll paused={paused} />
        </>
      ) : null}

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

        <button type="button" aria-expanded={mixerOpen} aria-controls="ambient-mixer" onClick={() => { setMixerOpen(!mixerOpen); }}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-2 text-xs cursor-pointer">
          <AudioBreezeIcon className="size-3.5 shrink-0" aria-hidden="true" /> Sounds
        </button>
        {selected.length > 0 ? (
          <button type="button" onClick={toggleMute} className="rounded-full px-2.5 py-2 text-xs cursor-pointer">{muted ? 'Unmute' : 'Mute'}</button>
        ) : null}
        {mixerOpen ? (
          <div id="ambient-mixer" aria-label="Sound mixer" role="group" className="absolute bottom-full left-0 mb-2 w-64 rounded-lg border p-3 shadow-lg"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}>
            <div className="mb-2 flex items-center justify-between text-sm font-medium">
              <span>Sound mixer</span>
              <button type="button" onClick={() => { setMixerOpen(false); }} aria-label="Close sound mixer" className="px-2 text-lg cursor-pointer">×</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {AMBIENCE_LAYERS.map((layer) => (
                <button key={layer} type="button" aria-pressed={selected.includes(layer)} onClick={() => { select(layer); }}
                  className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--bg)]">
                  {layer}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
