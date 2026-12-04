'use client';

import { useEffect, useEffectEvent, useRef } from 'react';
import { useReadingHistory } from '@/components/account/reading-history-provider';

export function useReadingProgress(
  slug: string,
  literary: boolean,
): {
  body: React.RefObject<HTMLDivElement | null>;
  read: boolean;
  canTrack: boolean;
  finish: () => void;
} {
  const { enabled, history, ready, record } = useReadingHistory();
  const body = useRef<HTMLDivElement>(null);
  const resumed = useRef<string | null>(null);
  const saved = history[slug]?.progress ?? 0;
  const canTrack = enabled && literary;
  const currentProgress = useEffectEvent(() => saved);

  useEffect(() => {
    const element = body.current;
    if (!ready || !canTrack || !element || !saved || saved === 100 || resumed.current === slug) return;
    if (new URLSearchParams(window.location.search).get('resume') !== '1') return;

    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      resumed.current = slug;
      const rect = element.getBoundingClientRect();
      window.scrollTo({
        top: window.scrollY + rect.top + rect.height * (saved / 100) - window.innerHeight / 2,
        behavior: 'instant',
      });
    });
    return () => {
      cancelled = true;
    };
  }, [canTrack, ready, saved, slug]);

  useEffect(() => {
    const element = body.current;
    if (!canTrack || !element || currentProgress() === 100) return;
    let pending = currentProgress();
    let lastQueued = pending;
    let interacted = false;
    let frame = 0;

    const flush = (): void => {
      if (pending <= lastQueued) return;
      lastQueued = pending;
      record(slug, pending);
    };
    const measure = (): void => {
      frame = 0;
      if (currentProgress() === 100) return;
      const rect = element.getBoundingClientRect();
      if (!rect.height || rect.top >= window.innerHeight) return;
      const line = window.innerHeight / 2;
      const progress =
        rect.bottom <= window.innerHeight ? 100 : Math.min(99, Math.floor(((line - rect.top) / rect.height) * 100));
      pending = Math.max(pending, progress);
      if (pending >= lastQueued + 5 || pending === 100) flush();
    };
    const markInteraction = (): void => {
      interacted = true;
    };
    const onScroll = (): void => {
      if (interacted && !frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener('wheel', markInteraction, { passive: true });
    window.addEventListener('touchmove', markInteraction, { passive: true });
    window.addEventListener('keydown', markInteraction);
    window.addEventListener('pointerdown', markInteraction);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', flush);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('wheel', markInteraction);
      window.removeEventListener('touchmove', markInteraction);
      window.removeEventListener('keydown', markInteraction);
      window.removeEventListener('pointerdown', markInteraction);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [canTrack, record, slug]);

  return {
    body,
    read: saved === 100,
    canTrack,
    finish: () => {
      record(slug, 100);
    },
  };
}
