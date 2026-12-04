'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DemoVariant } from '@/components/theme/variant-provider';
import { AMBIENCE_SOUNDS, AmbienceEngine, type AmbienceLevels, type AmbienceSound } from './ambience-engine';

const MIX_KEY = 'calum-sound-mix';
const DEFAULT_LEVELS: AmbienceLevels = { rain: 0.6, waves: 0.55, birds: 0.5, fire: 0.6, crickets: 0.5 };

export interface NatureAmbience {
  /** Each sound's volume (kept while it's off, so it comes back the same). */
  levels: AmbienceLevels;
  /** Sounds that are on. */
  on: AmbienceSound[];
  muted: boolean;
  toggle: (sound: AmbienceSound) => void;
  setLevel: (sound: AmbienceSound, level: number) => void;
  toggleMute: () => void;
  stopAll: () => void;
}

/** Remembered slider positions; nothing plays until the visitor taps. */
function savedLevels(): AmbienceLevels {
  try {
    const raw = window.localStorage.getItem(MIX_KEY);
    if (!raw) return DEFAULT_LEVELS;
    const parsed = JSON.parse(raw) as Partial<Record<string, unknown>>;
    const next = { ...DEFAULT_LEVELS };
    for (const sound of AMBIENCE_SOUNDS) {
      const v = parsed[sound];
      if (typeof v === 'number' && v > 0 && v <= 1) next[sound] = v;
    }
    return next;
  } catch {
    return DEFAULT_LEVELS;
  }
}

export function useNatureAmbience(variant: DemoVariant): NatureAmbience {
  const [levels, setLevels] = useState<AmbienceLevels>(DEFAULT_LEVELS);
  const [on, setOn] = useState<AmbienceSound[]>([]);
  const [muted, setMuted] = useState(false);
  const engineRef = useRef<AmbienceEngine | null>(null);
  const mood = variant === 'midnight' ? 'night' : 'day';

  useEffect(() => {
    // Reading saved slider positions after hydration is intentional.
    setLevels(savedLevels());
  }, []);
  useEffect(() => {
    engineRef.current?.setMood(mood);
  }, [mood]);
  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  /** Pushes the whole mix to the engine (created on the first tap). */
  const apply = useCallback(
    (nextOn: AmbienceSound[], nextLevels: AmbienceLevels, quiet: boolean): void => {
      if (nextOn.length && !quiet) engineRef.current ??= AmbienceEngine.create(mood);
      const engine = engineRef.current;
      if (!engine) return;
      for (const sound of AMBIENCE_SOUNDS) engine.setLevel(sound, nextOn.includes(sound) ? nextLevels[sound] : 0);
      if (quiet || !nextOn.length) engine.stop();
      else engine.start();
    },
    [mood],
  );

  const remember = (next: AmbienceLevels): void => {
    try {
      window.localStorage.setItem(MIX_KEY, JSON.stringify(next));
    } catch {
      // private mode: the mix just isn't remembered
    }
  };

  return {
    levels,
    on,
    muted,
    toggle: (sound) => {
      const nextOn = on.includes(sound) ? on.filter((s) => s !== sound) : [...on, sound];
      // Turning a sound on is a clear "I want to hear this": unmute.
      const quiet = nextOn.length > on.length ? false : muted;
      setOn(nextOn);
      setMuted(quiet);
      apply(nextOn, levels, quiet);
    },
    setLevel: (sound, level) => {
      // Moving a slider turns its sound on; dragging it to zero turns it off
      // and keeps the last volume for next time.
      if (level <= 0) {
        const nextOn = on.filter((s) => s !== sound);
        setOn(nextOn);
        apply(nextOn, levels, muted);
        return;
      }
      const nextLevels = { ...levels, [sound]: level };
      const nextOn = on.includes(sound) ? on : [...on, sound];
      setLevels(nextLevels);
      setOn(nextOn);
      setMuted(false);
      remember(nextLevels);
      apply(nextOn, nextLevels, false);
    },
    toggleMute: () => {
      setMuted(!muted);
      apply(on, levels, !muted);
    },
    stopAll: () => {
      setOn([]);
      setMuted(false);
      apply([], levels, false);
    },
  };
}
