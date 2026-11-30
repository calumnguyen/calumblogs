'use client';

import { useEffect, useState } from 'react';

/**
 * True while the visitor is scrolling down past the top of the page, so
 * chrome (header, floating switcher) can tuck away and give the text room.
 * Scrolling up, reaching the top, or reaching the bottom brings it back.
 * Only kicks in below the `sm` breakpoint, where screen space is scarce.
 */
export function useScrollHide(threshold = 96): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = (): void => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      const mobile = window.innerWidth < 640;
      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 24;

      if (!mobile || y < threshold || nearBottom) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      if (Math.abs(delta) > 6) lastY = y;
    };

    const onScroll = (): void => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold]);

  return hidden;
}
