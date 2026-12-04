'use client';

import React from 'react';
import Image from 'next/image';

export interface BotanicalButterflyProps {
  className?: string;
}

/**
 * Painted 17th-century Dutch tortoiseshell butterfly easter egg
 * that rests lightly on frames or colophons and flutters occasionally.
 */
export function BotanicalButterfly({
  className = '',
}: BotanicalButterflyProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <Image
        src="/botanical/butterfly.png"
        alt=""
        width={64}
        height={64}
        unoptimized
        draggable={false}
        className="botanical-painted-icon botanical-ambient botanical-flutter size-full"
      />
    </span>
  );
}
