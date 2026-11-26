'use client';

import React from 'react';
import Image from 'next/image';
import { useVariant } from '@/components/theme/variant-provider';

export function StillLifeArtwork({
  className = '',
}: {
  className?: string;
}): React.JSX.Element {
  const { variant } = useVariant();
  const isPaper = variant === 'paper';

  if (isPaper) {
    return (
      <figure
        className={`relative border px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 transition-all duration-300 ${className}`}
        style={{
          backgroundColor: '#efe7d8',
          borderColor: 'rgba(26, 23, 20, 0.14)',
          boxShadow: '0 22px 50px rgba(26, 23, 20, 0.1)',
        }}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden ring-1 ring-black/10 shadow-[inset_0_1px_6px_rgba(26,23,20,0.2)]">
          <Image
            src="/hero-still-life.jpg"
            alt="Dutch floral still life painting"
            fill
            priority
            quality={90}
            sizes="(max-width: 640px) 360px, (max-width: 1024px) 410px, 460px"
            className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
          />
        </div>
        <figcaption
          className="mt-3.5 sm:mt-4 flex items-center justify-between text-[13px] italic"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
        >
          <span>Gôn. Lùm.</span>
          <span>California</span>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className={`relative ${className}`}>
      {/* Subtle warm umber ambient glow behind the bouquet */}
      <div
        className="pointer-events-none absolute -inset-6"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(74, 46, 36, 0.22), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative aspect-[4/5] w-full overflow-hidden">
        <Image
          src="/hero-still-life.jpg"
          alt="Dutch floral still life painting"
          fill
          priority
          quality={90}
          sizes="(max-width: 640px) 380px, (max-width: 1024px) 440px, 490px"
          className="object-cover contrast-[1.06] saturate-[1.06] transition-transform duration-700 ease-out hover:scale-[1.02]"
        />
        {/* 4 soft linear edge feathers matching #12110f */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, #12110f 0%, transparent 14%, transparent 84%, #12110f 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, #12110f 0%, transparent 16%, transparent 86%, #12110f 100%)',
          }}
          aria-hidden="true"
        />
      </div>

      <figcaption
        className="mt-2.5 text-right text-[13px] italic opacity-85"
        style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
      >
        memento-mori
      </figcaption>
    </figure>
  );
}
