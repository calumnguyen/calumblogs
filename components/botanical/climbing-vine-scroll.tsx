'use client';

import React from 'react';
import Image from 'next/image';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useVariant } from '@/components/theme/variant-provider';
import { usePointerParallax } from './use-pointer-parallax';

export interface ClimbingVineScrollProps {
  paused?: boolean;
  className?: string;
}

/**
 * Mobile-first asymmetric Philodendron Pink Princess climbing stem sitting behind
 * page content (`-z-10`). Present organically from the start (`scroll = 0`),
 * with gentle spring scroll parallax and mouse depth.
 */
export function ClimbingVineScroll({
  paused = false,
  className = '',
}: ClimbingVineScrollProps): React.JSX.Element {
  const { variant } = useVariant();
  const isPaper = variant === 'paper';
  const prefersReduced = useReducedMotion();
  const disableMotion = (prefersReduced ?? false) || paused;

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 42,
    damping: 22,
    mass: 0.85,
  });

  const { x: ptrX } = usePointerParallax(!disableMotion);
  const vinePtrX = useTransform(ptrX, [-1, 1], [5, -5]);

  const vineY = useTransform(smoothProgress, [0, 1], [12, -24]);
  const vineRotate = useTransform(smoothProgress, [0, 0.5, 1], [-1.5, 1.5, -0.5]);

  const opacityClass = isPaper ? 'opacity-85' : 'opacity-90';
  const positionClass =
    'absolute -bottom-16 sm:-bottom-12 -left-20 sm:-left-14 lg:-left-16 xl:-left-10 h-[54vh] sm:h-[72vh] lg:h-[78vh] w-[62vw] max-w-[260px] sm:max-w-[390px] lg:max-w-[440px] [mask-image:radial-gradient(ellipse_88%_88%_at_14%_88%,black_44%,rgba(0,0,0,0.30)_72%,transparent_100%)] sm:[mask-image:linear-gradient(to_top,transparent_0%,black_12%,black_100%)]';

  if (disableMotion) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
      >
        <div className={`${positionClass} ${opacityClass}`}>
          <Image
            src="/botanical/philodendron-climb.png"
            alt=""
            fill
            unoptimized
            priority={false}
            className="botanical-painted-flora object-contain object-bottom"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
    >
      <motion.div
        className={`${positionClass} ${opacityClass} origin-bottom-left`}
        style={{
          x: vinePtrX,
          y: vineY,
          rotate: vineRotate,
        }}
      >
        <Image
          src="/botanical/philodendron-climb.png"
          alt=""
          fill
          unoptimized
          priority={false}
          className="botanical-painted-flora object-contain object-bottom"
        />
      </motion.div>
    </div>
  );
}
