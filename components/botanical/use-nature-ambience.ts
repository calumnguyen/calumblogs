'use client';

import { useEffect, useRef, useState } from 'react';
import type { DemoVariant } from '@/components/theme/variant-provider';
import { AmbienceEngine, type AmbienceLayer } from './ambience-engine';

export function useNatureAmbience(variant: DemoVariant): {
  selected: AmbienceLayer[];
  muted: boolean;
  select: (layer: AmbienceLayer) => void;
  toggleMute: () => void;
} {
  const [selected, setSelected] = useState<AmbienceLayer[]>([]);
  const [muted, setMuted] = useState(false);
  const engineRef = useRef<AmbienceEngine | null>(null);
  const mood = variant === 'midnight' ? 'night' : 'day';

  useEffect(() => { engineRef.current?.setMood(mood); }, [mood]);
  useEffect(() => () => { engineRef.current?.dispose(); engineRef.current = null; }, []);

  const apply = (layers: AmbienceLayer[], quiet: boolean): void => {
    if (layers.length && !quiet) engineRef.current ??= AmbienceEngine.create(mood);
    const engine = engineRef.current;
    if (!engine) return;
    if (quiet || !layers.length) {
      engine.stop();
    } else {
      engine.setLayers(layers);
      engine.start();
    }
  };

  return {
    selected,
    muted,
    select: (layer) => {
      const next = selected.includes(layer) ? selected.filter((item) => item !== layer) : [...selected, layer];
      setSelected(next);
      apply(next, muted);
    },
    toggleMute: () => {
      setMuted(!muted);
      apply(selected, !muted);
    },
  };
}
