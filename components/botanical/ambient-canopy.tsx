'use client';

import React from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useVariant } from '@/components/theme/variant-provider';
import { usePointerParallax } from './use-pointer-parallax';

export interface AmbientCanopyProps {
  paused?: boolean;
  className?: string;
}

const FIREFLIES: {
  left: string;
  top: string;
  size: string;
  duration: string;
  delay: string;
}[] = [
  { left: '14%', top: '26%', size: 'size-1.5', duration: '15s', delay: '0s' },
  { left: '82%', top: '34%', size: 'size-1', duration: '18s', delay: '-4s' },
  { left: '22%', top: '68%', size: 'size-1', duration: '14s', delay: '-7s' },
  { left: '76%', top: '74%', size: 'size-1.5', duration: '19s', delay: '-2.5s' },
  { left: '48%', top: '84%', size: 'size-1', duration: '16s', delay: '-9s' },
  { left: '9%', top: '48%', size: 'size-1.5', duration: '17s', delay: '-5.5s' },
];

/**
 * Mobile-first asymmetric background atmosphere:
 * keeps dappled canopy light / midnight fireflies behind content (`-z-10`)
 * while elevating the top-right Philodendron Pink Princess leaf cluster to `z-20`
 * so it layers gracefully in front of the hero painting (yet below `SiteHeader`'s `z-30`).
 */
export function AmbientCanopy({
  paused = false,
  className = '',
}: AmbientCanopyProps): React.JSX.Element {
  const { variant } = useVariant();
  const isPaper = variant === 'paper';
  const prefersReduced = useReducedMotion();
  const disableMotion = (prefersReduced ?? false) || paused;

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 22,
    mass: 0.7,
  });

  const { x: ptrX, y: ptrY } = usePointerParallax(!disableMotion);
  const zero = useMotionValue(0);

  const canopyRotate = useTransform(smoothProgress, [0, 0.5, 1], [0, -5, 2.5]);
  const canopyScrollY = useTransform(smoothProgress, [0, 0.5, 1], [0, 8, -4]);
  const canopyScrollX = useTransform(smoothProgress, [0, 0.5, 1], [0, -6, 2]);
  const canopyPtrX = useTransform(ptrX, [-1, 1], [5, -5]);
  const canopyPtrY = useTransform(ptrY, [-1, 1], [4, -4]);

  const canopyX = useTransform(
    [canopyScrollX, canopyPtrX, zero],
    ([sx, px]: number[]) => (sx ?? 0) + (px ?? 0),
  );
  const canopyY = useTransform(
    [canopyScrollY, canopyPtrY, zero],
    ([sy, py]: number[]) => (sy ?? 0) + (py ?? 0),
  );

  return (
    <>
      <div
        aria-hidden="true"
        data-botanical-paused={paused ? 'true' : undefined}
        className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
      >
        {/* Dappled sage canopy glow (top-left) */}
        <div
          className="botanical-ambient botanical-breathe absolute -top-32 -left-28 h-[34rem] w-[34rem] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 45% 45%, var(--accent-soft) 0%, transparent 68%)',
          }}
        />

        {/* Warm afternoon / candlelit umber glow (bottom-right) */}
        <div
          className="botanical-ambient botanical-breathe-alt absolute -bottom-36 -right-24 h-[32rem] w-[32rem] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 55% 55%, rgba(184, 148, 94, 0.12) 0%, transparent 70%)',
          }}
        />

        {/* 02 Letters: afternoon dappled leaf shadows drifting softly across paper */}
        {isPaper ? (
          <>
            <div
              className="botanical-ambient botanical-shadow-drift absolute top-[18%] right-[12%] h-72 w-96 rounded-[45%_55%_60%_40%] blur-3xl opacity-[0.06]"
              style={{ backgroundColor: '#4c5e46' }}
            />
            <div
              className="botanical-ambient botanical-shadow-drift absolute bottom-[14%] left-[8%] h-64 w-80 rounded-[55%_45%_40%_60%] blur-3xl opacity-[0.05]"
              style={{
                backgroundColor: '#8f6b36',
                animationDelay: '-11s',
              }}
            />
          </>
        ) : (
          /* 01 Midnight: quiet warm-amber fireflies / pollen motes */
          FIREFLIES.map((fly, idx) => (
            <span
              key={idx}
              className={`botanical-ambient botanical-firefly absolute rounded-full ${fly.size}`}
              style={{
                left: fly.left,
                top: fly.top,
                animationDuration: fly.duration,
                animationDelay: fly.delay,
                backgroundColor: '#b8945e',
                boxShadow: '0 0 10px 2px rgba(184, 148, 94, 0.45)',
              }}
            />
          ))
        )}
      </div>

      {/* Top-right asymmetric Philodendron Pink Princess leaf cluster above hero image (`z-[25]`, below navbar `z-30`) */}
      <div
        aria-hidden="true"
        data-botanical-paused={paused ? 'true' : undefined}
        className={`pointer-events-none fixed inset-0 z-[25] overflow-hidden ${className}`}
      >
        <motion.div
          className={`absolute top-[5.5rem] -right-14 w-48 h-48 sm:top-[4.5rem] sm:-right-10 sm:w-72 sm:h-72 lg:w-[24rem] lg:h-[24rem] origin-top-right ${
            isPaper ? 'opacity-85' : 'opacity-90'
          }`}
          style={
            disableMotion
              ? undefined
              : {
                  rotate: canopyRotate,
                  y: canopyY,
                  x: canopyX,
                }
          }
        >
          <div className="botanical-ambient botanical-sway relative h-full w-full">
            <Image
              src="/botanical/philodendron-top.png"
              alt=""
              fill
              unoptimized
              priority={false}
              className="botanical-painted-flora object-contain object-right-top"
            />
          </div>
        </motion.div>
      </div>
    </>
  );
}
