'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bird, CloudRain, Flame, MoonStar, Waves, X } from 'lucide-react';
import { AMBIENCE_SOUNDS, SOUND_LABEL, type AmbienceSound } from './ambience-engine';
import type { NatureAmbience } from './use-nature-ambience';

const ICON: Record<AmbienceSound, typeof Bird> = {
  rain: CloudRain,
  waves: Waves,
  birds: Bird,
  fire: Flame,
  crickets: MoonStar,
};

const HINT: Record<AmbienceSound, string> = {
  rain: 'Soft rain on the leaves',
  waves: 'A slow shore',
  birds: 'A garden, a light breeze',
  fire: 'Crackling logs',
  crickets: 'A warm night outside',
};

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

/**
 * Pick a few sounds and set each one's volume, like a noise mixer. On phones
 * it is a bottom sheet (big rows, full-width sliders, room for the home
 * indicator); from `sm` up it floats above the controls pill.
 */
export function SoundMixer({
  ambience,
  anchorRef,
  onClose,
}: {
  ambience: NatureAmbience;
  /** The controls pill: taps on it don't count as "outside". */
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}): React.JSX.Element {
  const { levels, on, muted, toggle, setLevel, stopAll } = ambience;
  const panelRef = useRef<HTMLDivElement>(null);

  // Escape or a tap outside closes it (the sounds keep playing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: PointerEvent): void => {
      if (!(e.target instanceof Node)) return;
      if (panelRef.current?.contains(e.target) || anchorRef.current?.contains(e.target)) return;
      onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [anchorRef, onClose]);

  // Portaled to <body>: the pill's backdrop blur would otherwise trap
  // `position: fixed` inside it.
  return createPortal(
    <>
      <div
        className="sound-sheet-backdrop fixed inset-0 z-[60] touch-none bg-black/35 sm:hidden"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        id="ambient-mixer"
        role="group"
        aria-labelledby="ambient-mixer-title"
        className="sound-sheet fixed inset-x-0 bottom-0 z-[61] max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl border-t px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:inset-x-auto sm:left-4 sm:bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+2.75rem)] sm:w-[21rem] sm:rounded-2xl sm:border sm:p-3 sm:shadow-xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
      >
        <div
          className="mx-auto mb-2 h-1 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--border-strong)' }}
          aria-hidden="true"
        />
        <div className="mb-1 flex items-start justify-between gap-3 pl-1">
          <div>
            <p id="ambient-mixer-title" className="text-lg leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
              Sounds
            </p>
            <p className="text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
              {muted && on.length ? 'Muted. ' : ''}Mix a few to read by.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 -mt-1 inline-flex size-11 items-center sm:size-10 justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
            style={{ color: 'var(--muted)' }}
            aria-label="Close sounds"
          >
            <X className="size-5 sm:size-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-1 sm:space-y-0.5">
          {AMBIENCE_SOUNDS.map((sound) => {
            const Icon = ICON[sound];
            const active = on.includes(sound);
            const percent = Math.round(levels[sound] * 100);
            return (
              <li key={sound} className="grid grid-cols-1 items-center sm:grid-cols-[minmax(0,1fr)_7rem] sm:gap-2">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    toggle(sound);
                  }}
                  className="group flex min-h-14 min-w-0 items-center gap-3 rounded-xl px-1 py-1.5 text-left sm:min-h-0 transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
                >
                  <span
                    className="flex size-11 shrink-0 items-center sm:size-10 justify-center rounded-full border transition-colors"
                    style={{
                      borderColor: active ? 'transparent' : 'var(--border-strong)',
                      backgroundColor: active ? 'var(--accent-rose)' : 'transparent',
                      color: active ? 'var(--bg)' : 'var(--ink-soft)',
                    }}
                    aria-hidden="true"
                  >
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className="block text-[15px] font-medium sm:text-[14px] leading-tight"
                      style={{ ...ui, color: active ? 'var(--ink)' : 'var(--ink-soft)' }}
                    >
                      {SOUND_LABEL[sound]}
                    </span>
                    <span
                      className="block truncate text-[13px] sm:text-[12px]"
                      style={{ ...ui, color: 'var(--muted)' }}
                    >
                      {HINT[sound]}
                    </span>
                  </span>
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={active ? percent : 0}
                  onChange={(e) => {
                    setLevel(sound, Number(e.target.value) / 100);
                  }}
                  aria-label={`${SOUND_LABEL[sound]} volume`}
                  aria-valuetext={active ? `${String(percent)}%` : 'Off'}
                  className="-mt-1 mb-1 ml-[3.5rem] h-9 w-[calc(100%-3.75rem)] cursor-pointer sm:m-0 sm:h-10 sm:w-full"
                  style={{ accentColor: 'var(--accent-rose)', opacity: active ? 1 : 0.45 }}
                />
              </li>
            );
          })}
        </ul>

        {on.length > 0 ? (
          <div className="mt-2 flex justify-end border-t pt-2" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={stopAll}
              className="inline-flex min-h-11 items-center rounded-full px-4 text-[13px] sm:min-h-9 sm:px-3 sm:text-[12px] font-medium transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
              style={{ ...ui, color: 'var(--ink-soft)' }}
            >
              Stop all
            </button>
          </div>
        ) : null}
      </div>
    </>,
    document.body,
  );
}
