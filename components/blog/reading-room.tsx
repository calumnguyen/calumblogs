'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Pause } from 'lucide-react';
import { AudioBreezeIcon, QuillLeafIcon, VerseSprigIcon } from '@/components/botanical/botanical-icons';
import { VineDivider } from '@/components/botanical/botanical-dividers';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { ReadingColophon } from '@/components/botanical/reading-colophon';
import { useVariant } from '@/components/theme/variant-provider';
import { SaveButton } from '@/components/account/save-button';
import { SubscribeForm } from '@/components/account/subscribe-form';
import { ShareStory } from '@/components/blog/share-story';
import { useReadingProgress } from '@/components/blog/use-reading-progress';
import { formatLangLabel, formatShortDate, isLiterary, type WritingSummary } from '@/lib/writings';

interface ReadingRoomProps {
  post: WritingSummary;
  prevPost?: WritingSummary;
  nextPost?: WritingSummary;
  externalUrl?: string;
  repository?: string;
  children: React.ReactNode;
}

const COVER_GRADIENTS: Record<string, string> = {
  dusk: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(196, 123, 134, 0.14), transparent 72%)',
  sage: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(132, 165, 130, 0.14), transparent 72%)',
  rose: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(185, 110, 128, 0.16), transparent 72%)',
  ocean: 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(110, 148, 178, 0.15), transparent 72%)',
};

export function ReadingRoom({
  post,
  prevPost,
  nextPost,
  externalUrl,
  repository,
  children,
}: ReadingRoomProps): React.JSX.Element {
  const { variant } = useVariant();
  const isPaper = variant === 'paper';
  const isPoem = post.kind === 'poem';
  const isCenteredPoem = isPoem && post.align === 'center';
  const { body, read, canTrack, finish } = useReadingProgress(post.slug, isLiterary(post.kind));

  const [progress, setProgress] = useState(0);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  useEffect(() => {
    const onScroll = (): void => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const next = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setProgress(next);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const coverBg = !isPaper && post.coverTone ? COVER_GRADIENTS[post.coverTone] : undefined;

  return (
    <main className="relative">
      {/* Subtle progress line fixed at bottom edge of viewport or top */}
      <div className="fixed top-0 left-0 right-0 z-40 h-[2px] pointer-events-none" aria-hidden="true">
        <div
          className="h-full transition-[width] duration-150 ease-out"
          style={{
            width: `${String(progress)}%`,
            backgroundColor: 'var(--accent-rose)',
          }}
        />
      </div>

      {/* Soft atmospheric wash on After Midnight */}
      {coverBg ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72"
          style={{ background: coverBg }}
          aria-hidden="true"
        />
      ) : null}

      <article
        className="relative mx-auto max-w-3xl px-6 sm:px-10 pt-10 sm:pt-14 pb-8"
        lang={post.lang === 'vi' ? 'vi' : undefined}
      >
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            href={post.kind === 'archive' ? '/about' : '/blogs'}
            className="-my-2 -ml-1 inline-flex items-center gap-1.5 px-1 py-2.5 text-sm font-medium transition-colors hover:text-[var(--ink)]"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
          >
            <ArrowLeft className="size-3.5" />
            <span>{post.kind === 'archive' ? 'Back to work' : 'All writings'}</span>
          </Link>
          {post.kind === 'archive' ? null : <SaveButton slug={post.slug} title={post.title} />}
        </div>

        {/* Single-source clean header */}
        <header
          className={`pb-8 mb-10 border-b ${isCenteredPoem ? 'text-center' : 'text-left'}`}
          style={{ borderColor: 'var(--border)' }}
        >
          <EditorialReveal delay={0.05}>
            <h1
              className="text-3xl sm:text-5xl font-normal tracking-tight leading-[1.14]"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              {post.title}
            </h1>
          </EditorialReveal>

          {post.description ? (
            <EditorialReveal
              as="p"
              delay={0.18}
              className={`mt-4 text-base sm:text-lg italic leading-relaxed ${
                isCenteredPoem ? 'mx-auto max-w-xl' : 'max-w-xl'
              }`}
            >
              <span style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}>{post.description}</span>
            </EditorialReveal>
          ) : null}

          <EditorialReveal delay={0.28} y={8}>
            <p
              className={`mt-5 inline-flex items-center gap-2 text-[13px] ${isCenteredPoem ? 'justify-center' : ''}`}
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              {isPoem ? (
                <VerseSprigIcon className="size-4 opacity-90" />
              ) : (
                <QuillLeafIcon className="size-4 opacity-90" />
              )}
              <span>
                {[
                  post.location,
                  post.date ? formatShortDate(post.date) : null,
                  formatLangLabel(post.lang),
                  `${String(post.readingMinutes)} min read`,
                  read ? 'Read' : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </p>
          </EditorialReveal>

          {post.audio ? (
            <div
              className={`mt-6 inline-flex items-center gap-3 rounded-full border px-4 py-1.5 text-[13px] ${
                isCenteredPoem ? 'mx-auto' : ''
              }`}
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--surface)',
                fontFamily: 'var(--font-ui)',
                color: 'var(--ink-soft)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setIsPlayingDemo((prev) => !prev);
                }}
                className="flex size-6 items-center justify-center rounded-full cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-rose)',
                  color: '#fff',
                }}
                aria-label={isPlayingDemo ? 'Pause audio note' : 'Play audio note'}
              >
                {isPlayingDemo ? <Pause className="size-3" /> : <Play className="size-3 translate-x-[0.5px]" />}
              </button>
              <AudioBreezeIcon className="size-3.5" style={{ color: 'var(--accent)' }} />
              <span>{isPlayingDemo ? 'Playing voice memo · 0:42 / 1:18 (demo)' : 'Voice memo · 1:18'}</span>
            </div>
          ) : null}
        </header>

        {/* Body */}
        <motion.div
          ref={body}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className={isPoem ? `poem-body ${isCenteredPoem ? 'text-center' : 'text-left'}` : 'prose-editorial'}
        >
          {children}
        </motion.div>

        {post.kind === 'archive' ? null : (
          <div
            className={`mt-14 flex flex-wrap items-center gap-4 text-[13px] ${isCenteredPoem ? 'justify-center' : ''}`}
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
          >
            <SaveButton slug={post.slug} title={post.title} />
            <Link
              href={`/contact?piece=${encodeURIComponent(post.slug)}`}
              className="inline-block py-2.5 underline underline-offset-4 hover:text-[var(--ink)]"
            >
              Write back to Calum
            </Link>
            <ShareStory slug={post.slug} title={post.title} />
            {canTrack && !read ? (
              <button
                type="button"
                onClick={finish}
                className="py-2.5 underline underline-offset-4 hover:text-[var(--ink)]"
              >
                Mark as read
              </button>
            ) : null}
          </div>
        )}

        {post.kind === 'archive' ? null : <SubscribeForm className="mt-8 text-left" />}

        {/* Optional Archive Links */}
        {post.kind === 'archive' && (externalUrl ?? repository) ? (
          <div
            className="mt-10 flex flex-wrap gap-4 border-t pt-6 text-sm font-medium"
            style={{
              borderColor: 'var(--border)',
              fontFamily: 'var(--font-ui)',
              color: 'var(--muted)',
            }}
          >
            {externalUrl ? (
              <Link
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[var(--ink)]"
              >
                External link ↗
              </Link>
            ) : null}
            {repository ? (
              <Link
                href={`https://github.com/${repository}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[var(--ink)]"
              >
                GitHub ↗
              </Link>
            ) : null}
          </div>
        ) : null}

        {post.kind === 'archive' ? null : <ReadingColophon />}

        {/* Equal-height borderless Prev / Next Navigation */}
        {prevPost || nextPost ? (
          <>
            {post.kind === 'archive' ? <VineDivider variant="bud" className="mt-14 mb-4 opacity-80" /> : null}
            <nav
              className={`${post.kind === 'archive' ? 'pt-6' : 'mt-8 border-t pt-8'} grid grid-cols-1 sm:grid-cols-2 gap-6`}
              style={post.kind === 'archive' ? undefined : { borderColor: 'var(--border)' }}
              aria-label="Adjacent writings"
            >
              <div>
                {prevPost ? (
                  <Link href={`/blogs/${prevPost.slug}`} className="group block">
                    <span
                      className="text-[13px] font-medium"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                    >
                      ← Previous
                    </span>
                    <p
                      className="mt-1 text-lg font-normal group-hover:text-[var(--accent-rose)] transition-colors"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    >
                      {prevPost.title}
                    </p>
                  </Link>
                ) : null}
              </div>

              <div className="sm:text-right">
                {nextPost ? (
                  <Link href={`/blogs/${nextPost.slug}`} className="group block">
                    <span
                      className="text-[13px] font-medium"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                    >
                      Next →
                    </span>
                    <p
                      className="mt-1 text-lg font-normal group-hover:text-[var(--accent-rose)] transition-colors"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    >
                      {nextPost.title}
                    </p>
                  </Link>
                ) : null}
              </div>
            </nav>
          </>
        ) : null}
      </article>
    </main>
  );
}
