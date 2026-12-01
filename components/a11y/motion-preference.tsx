'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';

/** Every framer-motion animation follows the visitor's "reduce motion" setting. */
export function MotionPreference({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
