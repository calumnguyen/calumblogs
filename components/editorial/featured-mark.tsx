import React from 'react';
import { Star } from 'lucide-react';

/** Why a piece sits above newer ones: Calum pinned it. */
export function FeaturedMark({ className = '' }: { className?: string }): React.JSX.Element {
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${className}`} style={{ color: 'var(--accent-amber)' }}>
      <Star className="size-3" fill="currentColor" aria-hidden="true" />
      Featured
    </span>
  );
}
