'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';

function subscribeMotion(cb: () => void): () => void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => {
    mq.removeEventListener('change', cb);
  };
}

/** True when the visitor asked for less motion (false on the server). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

/**
 * Types its text out a letter at a time with a blinking caret, a little
 * unevenly, like someone at a typewriter. Screen readers get the whole text
 * at once; reduced motion shows it straight away.
 */
export function Typewriter({
  text,
  speed = 55,
  delay = 0,
  start = true,
  caret = true,
  onDone,
  className,
  style,
}: {
  text: string;
  /** Average ms per letter. */
  speed?: number;
  delay?: number;
  start?: boolean;
  /** Keep the caret blinking after it finishes. */
  caret?: boolean;
  onDone?: () => void;
  className?: string;
  style?: React.CSSProperties;
}): React.JSX.Element {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  const done = reduced || count >= text.length;

  useEffect(() => {
    if (!start || reduced) return;
    let i = 0;
    let timer = 0;
    const tick = (): void => {
      i += 1;
      setCount(i);
      if (i >= text.length) return;
      const ch = text[i - 1] ?? '';
      // A breath after punctuation, a touch of unevenness elsewhere.
      const pause = /[.,!?…—:;]/.test(ch) ? speed * 5 : speed * (0.6 + Math.random() * 0.8);
      timer = window.setTimeout(tick, pause);
    };
    timer = window.setTimeout(tick, delay);
    return () => {
      window.clearTimeout(timer);
    };
  }, [start, reduced, text, speed, delay]);

  useEffect(() => {
    if (done && start) onDone?.();
  }, [done, start, onDone]);

  return (
    <span className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {reduced ? text : text.slice(0, count)}
        {caret && start ? <span className={`crush-caret${done ? ' crush-caret-idle' : ''}`} /> : null}
      </span>
    </span>
  );
}
