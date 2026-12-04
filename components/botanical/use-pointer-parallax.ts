'use client';

import { useEffect } from 'react';
import { useMotionValue, useSpring, type MotionValue } from 'framer-motion';

/**
 * Tracks normalized pointer coordinates `[-1, 1]` with gentle spring smoothing.
 * Only attaches on fine-pointer devices when enabled; zero React re-renders.
 */
export function usePointerParallax(enabled: boolean): {
  x: MotionValue<number>;
  y: MotionValue<number>;
} {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 45, damping: 28, mass: 0.8 });
  const y = useSpring(rawY, { stiffness: 45, damping: 28, mass: 0.8 });

  useEffect(() => {
    if (
      !enabled ||
      typeof window === 'undefined' ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onMove = (e: PointerEvent): void => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      rawX.set(nx);
      rawY.set(ny);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, [enabled, rawX, rawY]);

  return { x, y };
}
