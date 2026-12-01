'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Enables silky smooth wheel scrolling across the site via Lenis,
 * automatically stepping aside when reduced motion is preferred.
 */
export function SmoothScroll(): null {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return null;
}
