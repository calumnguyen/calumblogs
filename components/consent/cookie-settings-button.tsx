'use client';

import React from 'react';
import { resetChoice } from '@/lib/consent';

export function CookieSettingsButton({ className, style }: { className?: string; style?: React.CSSProperties }): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={() => {
        resetChoice();
      }}
      className={className}
      style={style}
    >
      Change cookie choice
    </button>
  );
}
