'use client';

import React from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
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

type BotanicalScene = 'home' | 'blogs' | 'work' | 'contact';

function sceneForPath(pathname: string): BotanicalScene {
  if (pathname === '/') return 'home';
  if (pathname === '/blogs') return 'blogs';
  if (
    pathname.startsWith('/work') ||
    pathname.startsWith('/about') ||
    pathname.startsWith('/edu') ||
    pathname.startsWith('/professional') ||
    pathname.startsWith('/webdev')
  ) {
    return 'work';
  }
  return 'contact';
}

const SCENE_CONFIG: Record<
  BotanicalScene,
  {
    src: string;
    bgSrc: string;
    wrapperClass: string;
    objectPosition: string;
    originClass: string;
    glowTopLeft: string;
    glowBottomRight: string;
    aboveHero: boolean;
  }
> = {
  home: {
    src: '/botanical/philodendron-top.png',
    bgSrc: '/botanical/bg-greenhouse.jpg',
    wrapperClass:
      'top-[5.5rem] -right-14 w-48 h-48 sm:top-[4.5rem] sm:-right-10 sm:w-72 sm:h-72 lg:w-[24rem] lg:h-[24rem]',
    objectPosition: 'object-right-top',
    originClass: 'origin-top-right',
    glowTopLeft: 'radial-gradient(circle at 45% 45%, var(--accent-soft) 0%, transparent 68%)',
    glowBottomRight:
      'radial-gradient(circle at 55% 55%, rgba(184, 148, 94, 0.12) 0%, transparent 70%)',
    aboveHero: true,
  },
  blogs: {
    src: '/botanical/monstera-blogs.png',
    bgSrc: '/botanical/bg-greenhouse.jpg',
    wrapperClass:
      'top-[5.5rem] -left-10 w-52 h-52 sm:top-[4.5rem] sm:-left-6 sm:w-72 sm:h-72 lg:w-[24rem] lg:h-[24rem] [mask-image:radial-gradient(ellipse_92%_92%_at_12%_12%,black_38%,rgba(0,0,0,0.28)_68%,transparent_100%)] sm:[mask-image:none]',
    objectPosition: 'object-left-top',
    originClass: 'origin-top-left',
    glowTopLeft:
      'radial-gradient(circle at 40% 40%, rgba(127, 148, 116, 0.16) 0%, transparent 68%)',
    glowBottomRight:
      'radial-gradient(circle at 60% 60%, rgba(76, 94, 70, 0.10) 0%, transparent 70%)',
    aboveHero: false,
  },
  work: {
    src: '/botanical/anthurium-work.png',
    bgSrc: '/botanical/bg-conservatory.jpg',
    wrapperClass:
      '-bottom-6 -right-10 w-52 h-52 sm:-bottom-8 sm:-right-8 sm:w-72 sm:h-72 lg:w-[24rem] lg:h-[24rem] [mask-image:radial-gradient(ellipse_92%_92%_at_88%_88%,black_40%,rgba(0,0,0,0.28)_70%,transparent_100%)] sm:[mask-image:none]',
    objectPosition: 'object-right-bottom',
    originClass: 'origin-bottom-right',
    glowTopLeft:
      'radial-gradient(circle at 45% 45%, rgba(184, 148, 94, 0.12) 0%, transparent 68%)',
    glowBottomRight:
      'radial-gradient(circle at 55% 55%, rgba(184, 148, 94, 0.15) 0%, transparent 70%)',
    aboveHero: false,
  },
  contact: {
    src: '/botanical/poppy-contact.png',
    bgSrc: '/botanical/bg-conservatory.jpg',
    wrapperClass:
      '-bottom-4 -right-8 w-52 h-52 sm:-bottom-6 sm:-right-6 sm:w-72 sm:h-72 lg:w-[23rem] lg:h-[23rem] [mask-image:radial-gradient(ellipse_92%_92%_at_88%_88%,black_40%,rgba(0,0,0,0.28)_70%,transparent_100%)] sm:[mask-image:none]',
    objectPosition: 'object-right-bottom',
    originClass: 'origin-bottom-right',
    glowTopLeft:
      'radial-gradient(circle at 45% 45%, var(--accent-soft) 0%, transparent 68%)',
    glowBottomRight:
      'radial-gradient(circle at 55% 55%, rgba(201, 90, 62, 0.13) 0%, transparent 70%)',
    aboveHero: false,
  },
};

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
 * Route-specific botanical scenes & atmosphere:
 * each main route gets its own real plant species, corner composition, and lighting.
 */
export function AmbientCanopy({
  paused = false,
  className = '',
}: AmbientCanopyProps): React.JSX.Element {
  const pathname = usePathname();
  const scene = sceneForPath(pathname);
  const cfg = SCENE_CONFIG[scene];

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

  const canopyRotate = useTransform(smoothProgress, [0, 0.5, 1], [0, -4.5, 2]);
  const canopyScrollY = useTransform(smoothProgress, [0, 0.5, 1], [0, 8, -4]);
  const canopyScrollX = useTransform(smoothProgress, [0, 0.5, 1], [0, -5, 2]);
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

  const floraOpacity = cfg.aboveHero
    ? isPaper
      ? 'opacity-85'
      : 'opacity-90'
    : isPaper
      ? 'opacity-60'
      : 'opacity-72';

  const plantNode = (
    <motion.div
      key={scene}
      initial={disableMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute ${cfg.wrapperClass} ${cfg.originClass}`}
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
      <div className={`botanical-ambient botanical-sway relative h-full w-full ${floraOpacity}`}>
        <Image
          src={cfg.src}
          alt=""
          fill
          unoptimized
          priority={false}
          className={`botanical-painted-flora object-contain ${cfg.objectPosition}`}
        />
      </div>
    </motion.div>
  );

  return (
    <>
      <div
        aria-hidden="true"
        data-botanical-paused={paused ? 'true' : undefined}
        className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
      >
        {/* Route-matched atmospheric botanical backdrop */}
        <Image
          src={cfg.bgSrc}
          alt=""
          fill
          unoptimized
          priority={false}
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-500 ${
            isPaper ? 'opacity-45' : 'opacity-55'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isPaper
              ? 'linear-gradient(180deg, rgba(245, 239, 228, 0.56) 0%, rgba(245, 239, 228, 0.70) 55%, rgba(237, 229, 214, 0.78) 100%)'
              : 'linear-gradient(180deg, rgba(18, 17, 15, 0.52) 0%, rgba(18, 17, 15, 0.66) 55%, rgba(14, 13, 11, 0.76) 100%)',
          }}
        />

        {/* Route-tuned ambient glow orbs */}
        <div
          className="botanical-ambient botanical-breathe absolute -top-32 -left-28 h-[34rem] w-[34rem] rounded-full blur-3xl"
          style={{ background: cfg.glowTopLeft }}
        />

        <div
          className="botanical-ambient botanical-breathe-alt absolute -bottom-36 -right-24 h-[32rem] w-[32rem] rounded-full blur-3xl"
          style={{ background: cfg.glowBottomRight }}
        />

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

        {cfg.aboveHero ? null : plantNode}
      </div>

      {cfg.aboveHero ? (
        <div
          aria-hidden="true"
          data-botanical-paused={paused ? 'true' : undefined}
          className={`pointer-events-none fixed inset-0 z-[25] overflow-hidden ${className}`}
        >
          {plantNode}
        </div>
      ) : null}
    </>
  );
}
