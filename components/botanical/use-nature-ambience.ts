'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DemoVariant } from '@/components/theme/variant-provider';
import { AmbienceEngine, type AmbienceMood } from './ambience-engine';

const moodFor = (variant: DemoVariant): AmbienceMood => (variant === 'midnight' ? 'night' : 'day');

/**
 * The "Breeze" toggle: a generative night-garden soundscape (wind, leaves,
 * a soft pad, rare chimes). Off by default; audio starts only on a click, and
 * the mood follows the theme.
 */
export function useNatureAmbience(variant: DemoVariant): {
  playing: boolean;
  toggle: () => void;
} {
  const [playing, setPlaying] = useState(false);
  const engineRef = useRef<AmbienceEngine | null>(null);
  const mood = moodFor(variant);

  useEffect(() => {
    engineRef.current?.setMood(mood);
  }, [mood]);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const toggle = useCallback((): void => {
    engineRef.current ??= AmbienceEngine.create(mood);
    const engine = engineRef.current;
    if (!engine) return;
    if (playing) {
      engine.stop();
      setPlaying(false);
    } else {
      engine.setMood(mood);
      engine.start();
      setPlaying(true);
    }
  }, [mood, playing]);

  return { playing, toggle };
}
