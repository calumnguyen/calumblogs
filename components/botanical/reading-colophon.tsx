'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { VineDivider } from './botanical-dividers';
import { BotanicalButterfly } from './botanical-butterfly';

/**
 * End-of-article colophon where the painted poppy crest gently blooms into view
 * as the reader finishes an essay or poem.
 */
export function ReadingColophon(): React.JSX.Element {
  return (
    <div className="mt-14 space-y-5 text-center" aria-hidden="true">
      <VineDivider variant="bud" className="opacity-85" />

      <motion.div
        initial={{ opacity: 0, scale: 0.78, rotate: -6 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto inline-flex flex-col items-center gap-2 pt-1"
      >
        <div className="relative">
          <Image
            src="/botanical/logo-poppy.png"
            alt=""
            width={56}
            height={56}
            unoptimized
            draggable={false}
            className="botanical-painted-icon size-11 opacity-90"
          />
          <BotanicalButterfly className="absolute -top-2 -right-5 size-6 rotate-12 opacity-90" />
        </div>
        <span
          className="text-[12px] italic tracking-wide"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
        >
          fin · memento-mori
        </span>
      </motion.div>
    </div>
  );
}
