import React from 'react';
import Image from 'next/image';

export interface VineDividerProps {
  variant?: 'sprig' | 'tendril' | 'bud';
  className?: string;
}

/** Painterly botanical section divider flanked by delicate fading hairlines. */
export function VineDivider({
  className = '',
}: VineDividerProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-4 py-1 ${className}`}
    >
      <span
        className="h-px flex-1 max-w-[140px]"
        style={{
          background:
            'linear-gradient(to right, transparent, var(--border-strong))',
        }}
      />

      <Image
        src="/botanical/divider-sprig.png"
        alt=""
        width={220}
        height={51}
        unoptimized
        draggable={false}
        className="botanical-painted-divider h-7 w-auto shrink-0 select-none opacity-90"
      />

      <span
        className="h-px flex-1 max-w-[140px]"
        style={{
          background:
            'linear-gradient(to left, transparent, var(--border-strong))',
        }}
      />
    </div>
  );
}

export interface BotanicalCornerProps {
  position?: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}

/** Subtle herbarium corner flourish for framing cards or artwork. */
export function BotanicalCorner({
  position = 'tl',
  className = '',
}: BotanicalCornerProps): React.JSX.Element {
  const transformClass =
    position === 'tr'
      ? '-scale-x-100'
      : position === 'bl'
        ? '-scale-y-100'
        : position === 'br'
          ? '-scale-x-100 -scale-y-100'
          : '';

  return (
    <Image
      src="/botanical/icons/pressed-petal.png"
      alt=""
      width={48}
      height={48}
      unoptimized
      draggable={false}
      aria-hidden="true"
      className={`botanical-painted-icon pointer-events-none size-8 select-none opacity-75 ${transformClass} ${className}`}
    />
  );
}
