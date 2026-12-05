import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FeaturedMark } from '@/components/editorial/featured-mark';
import { caseStudyHref, type CaseStudySummary } from '@/lib/case-study-links';

interface CaseStudyListProps {
  items: CaseStudySummary[];
  /** Hide this one (the case study being read). */
  exclude?: string;
}

/** Numbered case studies: company, the problem, and how long it takes to read. */
export function CaseStudyList({ items, exclude }: CaseStudyListProps): React.JSX.Element {
  const list = items.filter((c) => c.slug !== exclude);
  return (
    <ol className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
      {list.map((c, i) => (
        <li key={c.slug} style={{ borderColor: 'var(--border)' }}>
          <Link
            href={caseStudyHref(c.slug)}
            className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-4 sm:gap-x-6 py-5"
          >
            <span
              className="pt-1 text-[13px] tabular-nums"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0">
              {c.company ? (
                <span
                  className="block text-[12px] font-medium"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
                >
                  {c.company}
                </span>
              ) : null}
              <span
                className="mt-0.5 block text-xl sm:text-[1.4rem] leading-snug tracking-tight transition-colors group-hover:text-[var(--accent-rose)]"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                {c.topic}
              </span>
              <span
                className="mt-1.5 block text-sm leading-relaxed line-clamp-2"
                style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
              >
                {c.description}
              </span>
              <span
                className="mt-2 block text-[12px]"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                {c.year ? `${c.year} · ` : ''}
                {c.minutes} min read
                {c.featured ? <FeaturedMark className="ml-3 align-[-1px]" /> : null}
              </span>
            </span>
            <span
              className="mt-1 flex size-9 items-center justify-center rounded-full border transition-colors group-hover:border-[var(--accent-rose)] group-hover:text-[var(--accent-rose)]"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
              aria-hidden="true"
            >
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
