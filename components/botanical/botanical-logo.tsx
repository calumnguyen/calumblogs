'use client';

import React from 'react';
import Image from 'next/image';

export interface BotanicalLogoProps {
  variant?: 'mark' | 'lockup';
  className?: string;
}

/**
 * Hand-painted vermilion poppy & curling sage vine crest emblem.
 */
export function BotanicalLogo({
  variant = 'mark',
  className = '',
}: BotanicalLogoProps): React.JSX.Element {
  if (variant === 'lockup') {
    return (
      <span className={`inline-flex items-center gap-2.5 group ${className}`}>
        <Image
          src="/botanical/logo-poppy.png"
          alt=""
          width={72}
          height={72}
          unoptimized
          draggable={false}
          aria-hidden="true"
          className="botanical-painted-icon size-8 shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
        />
        <span
          className="text-xl sm:text-2xl italic tracking-tight"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
        >
          memento-mori
        </span>
      </span>
    );
  }

  return (
    <Image
      src="/botanical/logo-poppy.png"
      alt=""
      width={72}
      height={72}
      unoptimized
      draggable={false}
      aria-hidden="true"
      className={`botanical-painted-icon shrink-0 transition-transform duration-300 hover:scale-105 hover:-rotate-3 ${className}`}
    />
  );
}
