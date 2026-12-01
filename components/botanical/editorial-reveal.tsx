'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface EditorialRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  blur?: boolean;
  className?: string;
  as?: 'div' | 'span' | 'p';
}

const EASE_LITERARY = [0.22, 1, 0.36, 1] as const;

/**
 * Quiet "Ink-Settle" typography entrance tailored to memento-mori:
 * gentle vertical rise, subtle ink-focus unblur, and calm literary pacing.
 * Respects `prefers-reduced-motion` by rendering immediately with no blur/offset.
 */
export function EditorialReveal({
  children,
  delay = 0,
  duration = 0.72,
  y = 14,
  blur = true,
  className = '',
  as = 'div',
}: EditorialRevealProps): React.JSX.Element {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    if (as === 'span') {
      return <span className={`inline-block ${className}`}>{children}</span>;
    }
    if (as === 'p') {
      return <p className={className}>{children}</p>;
    }
    return <div className={className}>{children}</div>;
  }

  const initial = {
    opacity: 0,
    y,
    filter: blur ? 'blur(4px)' : 'blur(0px)',
  };
  const animate = {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
  };
  const transition = {
    duration,
    delay,
    ease: EASE_LITERARY,
  };

  if (as === 'span') {
    return (
      <motion.span
        initial={initial}
        animate={animate}
        transition={transition}
        className={`inline-block ${className}`}
      >
        {children}
      </motion.span>
    );
  }

  if (as === 'p') {
    return (
      <motion.p
        initial={initial}
        animate={animate}
        transition={transition}
        className={className}
      >
        {children}
      </motion.p>
    );
  }

  return (
    <motion.div
      initial={initial}
      animate={animate}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
