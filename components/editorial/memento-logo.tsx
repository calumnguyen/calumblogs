import React from 'react';

interface MementoLogoProps {
  className?: string;
}

export function MementoLogo({
  className = '',
}: MementoLogoProps): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Open editorial press brackets */}
      <path
        d="M 7.5 7 C 4.5 11.5 4.5 20.5 7.5 25"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <path
        d="M 24.5 7 C 27.5 11.5 27.5 20.5 24.5 25"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />

      {/* Minimalist poppy/tulip chalice */}
      <path
        d="M 11 11.5 C 11 16.5 21 16.5 21 11.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 11 11.5 C 13 11.5 14.6 12.8 16 14.6 C 17.4 12.8 19 11.5 21 11.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Central slender stem */}
      <path
        d="M 16 15.2 L 16 25.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle hourglass-leaf / press pedestal base */}
      <path
        d="M 12.2 25.5 C 14 24 18 24 19.8 25.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Single vermilion poppy accent dot */}
      <circle cx="16" cy="9.2" r="2" fill="var(--accent-rose)" />
    </svg>
  );
}
