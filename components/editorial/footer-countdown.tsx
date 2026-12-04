'use client';

import { useEffect, useState } from 'react';

const deadline = '2039-11-12T23:12:00-08:00';

export function FooterCountdown(): React.JSX.Element {
  const [remaining, setRemaining] = useState<number>();
  useEffect(() => {
    const update = (): void => { setRemaining(Math.max(0, Math.ceil((Date.parse(deadline) - Date.now()) / 1000))); };
    update();
    const timer = window.setInterval(update, 1000);
    return () => { window.clearInterval(timer); };
  }, []);
  const seconds = remaining ?? 0;
  const days = Math.floor(seconds / 86400);
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, '0')).join(':');
  return (
    <span
      className="whitespace-nowrap tabular-nums"
      style={{ fontFamily: 'var(--font-ui)', fontVariantNumeric: 'tabular-nums' }}
      role="timer"
      title="November 12, 2039 at 11:12 PM Pacific time"
    >
      {remaining === undefined ? 'Nov 12, 2039' : `${String(days)}d ${clock}`}
    </span>
  );
}
