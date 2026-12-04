import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES_PATH, type CaseStudySummary } from '@/lib/case-study-links';
import { CaseStudyList } from './case-study-list';

interface CaseStudyArticleProps {
  study: CaseStudySummary;
  others: CaseStudySummary[];
  children: React.ReactNode;
}

function monthYear(iso?: string): string | null {
  if (!iso) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** A case study, framed for people hiring: context, the work, then a way to talk. */
export function CaseStudyArticle({
  study,
  others,
  children,
}: CaseStudyArticleProps): React.JSX.Element {
  const when = monthYear(study.date);
  return (
    <main className="mx-auto w-full max-w-3xl px-5 sm:px-10 pt-8 sm:pt-14 pb-10">
      <Link
        href={CASE_STUDIES_PATH}
        className="-ml-1 inline-flex items-center gap-1.5 px-1 py-2 text-sm transition-colors hover:text-[var(--ink)]"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
      >
        <ArrowLeft className="size-3.5" />
        All case studies
      </Link>

      <header className="mt-6 sm:mt-8 space-y-4">
        <p
          className="text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
        >
          Case study{study.company ? ` · ${study.company}` : ''}
        </p>
        <h1
          className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          {study.topic}
        </h1>
        <p
          className="text-base sm:text-lg leading-relaxed"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
        >
          {study.description}
        </p>
        <div
          className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y py-3 text-[13px]"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)', borderColor: 'var(--border)' }}
        >
          {when ? <span>{when}</span> : null}
          <span>{study.minutes} min read</span>
          {study.url ? (
            <a
              href={study.url}
              target="_blank"
              rel="noopener noreferrer"
              className="-my-2 inline-flex items-center gap-1 py-2 hover:text-[var(--ink)]"
            >
              {host(study.url)} <ArrowUpRight className="size-3" />
            </a>
          ) : null}
        </div>
      </header>

      <div className="prose-editorial mt-8 sm:mt-10">{children}</div>

      {/* Talk about it */}
      <section
        className="mt-14 rounded-2xl border p-5 sm:p-7"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
        aria-label="Work with Calum"
      >
        <p
          className="text-xl sm:text-2xl tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          Facing something like this?
        </p>
        <p
          className="mt-1.5 text-sm sm:text-base leading-relaxed"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
        >
          Calum has run these numbers from the store floor and built the
          systems behind them. Tell him what you&apos;re working on.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" style={{ fontFamily: 'var(--font-ui)' }}>
          <Link
            href="/work#reach"
            className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            Message Calum <ArrowRight className="size-3.5" />
          </Link>
          <Link
            href="/about"
            className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors hover:border-[var(--border-strong)]"
            style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            Full background
          </Link>
        </div>
      </section>

      {others.length > 1 ? (
        <section className="mt-14" aria-labelledby="more-cases">
          <h2
            id="more-cases"
            className="mb-2 text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
          >
            More case studies
          </h2>
          <CaseStudyList items={others} exclude={study.slug} />
        </section>
      ) : null}
    </main>
  );
}
