'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  BriefcaseFernIcon,
  MailPetalIcon,
} from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { ContactForm } from '@/components/contact/contact-form';
import { CaseStudyList } from '@/components/work/case-study-list';
import { CASE_STUDIES_PATH, type CaseStudySummary } from '@/lib/case-study-links';
import {
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  WEB_PROJECT_GROUPS,
} from '@/lib/profile-data';

const FACTS: { value: string; label: string }[] = [
  { value: '8+', label: 'companies running on infrastructure he built' },
  { value: '50+', label: 'staff led as a general manager, P&L owner' },
  { value: '3', label: 'working languages — English, Vietnamese, French' },
  { value: "USC '22", label: 'Philosophy, Politics & Law · French' },
];

const SKILLS = [
  'Web infrastructure & product engineering',
  'Internal tools, CRM & portals',
  'Operations & P&L leadership',
  'Hiring, training & team systems',
  'Compliance & settlement workflows',
  'Bilingual client services (EN / VI)',
];

/** "I'm hiring" — the one-page version: who, what he does, proof, how to reach. */
interface RecruiterViewProps {
  caseStudies: CaseStudySummary[];
}

export function RecruiterView({ caseStudies }: RecruiterViewProps): React.JSX.Element {
  const topRoles = EXPERIENCE_DATA.slice(0, 4);
  /** Build groups the visitor opened to see every project. */
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <main className="mx-auto max-w-4xl px-6 sm:px-10 pt-12 sm:pt-16 pb-10">
      <header className="space-y-6">
        <EditorialReveal delay={0.04} y={10}>
          <p
            className="inline-flex items-center gap-2 text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
          >
            <BriefcaseFernIcon className="size-4.5" />
            <span>For recruiters &amp; collaborators · Pasadena, CA &amp; Ho Chi Minh City</span>
          </p>
        </EditorialReveal>
        <h1
          className="text-4xl sm:text-5xl lg:text-6xl font-normal tracking-[-0.025em] leading-[1.05]"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          <EditorialReveal as="span" delay={0.14}>
            Calum Nguyen
          </EditorialReveal>
          <br />
          <EditorialReveal as="span" delay={0.26} className="italic">
            <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              builds the systems small companies run on.
            </span>
          </EditorialReveal>
        </h1>
        <EditorialReveal
          as="p"
          delay={0.38}
          className="max-w-2xl text-base sm:text-lg leading-relaxed"
        >
          <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
            CTO at Lumina Trading LLC, building and running the digital
            infrastructure for 8+ companies. Before that, a restaurant general
            manager who owned the P&amp;L, the hiring and the training — so he
            builds software for the people who actually use it.
          </span>
        </EditorialReveal>

        <EditorialReveal delay={0.48} y={10}>
          <div className="flex flex-wrap items-center gap-3 pt-2" style={{ fontFamily: 'var(--font-ui)' }}>
            <Link
              href="#reach"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              <MailPetalIcon className="size-4" />
              <span>Message Calum</span>
              <ArrowRight className="size-3.5" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--border-strong)]"
              style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              Full background
            </Link>
            <a
              href="https://linkedin.com/in/calum-nguyen"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-2.5 text-sm font-medium transition-colors hover:text-[var(--ink)]"
              style={{ color: 'var(--muted)' }}
            >
              LinkedIn <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </EditorialReveal>
      </header>

      {/* Quick facts */}
      <section
        className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6 border-y py-6"
        style={{ borderColor: 'var(--border)' }}
        aria-label="At a glance"
      >
        {FACTS.map((f) => (
          <div key={f.label}>
            <p
              className="text-3xl font-normal"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              {f.value}
            </p>
            <p
              className="mt-1 text-[13px] leading-snug"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              {f.label}
            </p>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section className="mt-14" aria-labelledby="skills-heading">
        <h2
          id="skills-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          What he&apos;s good at
        </h2>
        <ul className="flex flex-wrap gap-2">
          {SKILLS.map((s) => (
            <li
              key={s}
              className="rounded-full border px-3.5 py-1.5 text-sm"
              style={{
                fontFamily: 'var(--font-ui)',
                borderColor: 'var(--border)',
                color: 'var(--ink-soft)',
              }}
            >
              {s}
            </li>
          ))}
        </ul>
      </section>

      {/* Experience */}
      <section className="mt-14" aria-labelledby="exp-heading">
        <div className="mb-2 flex items-baseline justify-between">
          <h2
            id="exp-heading"
            className="text-[13px] font-medium"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
          >
            Recent experience
          </h2>
          <Link
            href="/about"
            className="text-[13px] hover:text-[var(--ink)]"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
          >
            All {EXPERIENCE_DATA.length} roles →
          </Link>
        </div>
        <ol className="divide-y border-t" style={{ borderColor: 'var(--border)' }}>
          {topRoles.map((r) => (
            <li
              key={`${r.company}-${r.period}`}
              className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 py-5"
              style={{ borderColor: 'var(--border)' }}
            >
              <p
                className="sm:col-span-3 text-[13px] tabular-nums pt-1"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                {r.period}
              </p>
              <div className="sm:col-span-9">
                <p
                  className="text-xl font-normal"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                >
                  {r.role}{' '}
                  <span style={{ color: 'var(--muted)' }}>· {r.company}</span>
                </p>
                <p
                  className="mt-1 text-sm sm:text-base leading-relaxed"
                  style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                >
                  {r.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Case studies */}
      {caseStudies.length > 0 ? (
        <section className="mt-14" aria-labelledby="cases-heading">
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <h2
              id="cases-heading"
              className="text-[13px] font-medium"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
            >
              Case studies
            </h2>
            <Link
              href={CASE_STUDIES_PATH}
              className="text-[13px] hover:text-[var(--ink)]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              All case studies →
            </Link>
          </div>
          <CaseStudyList items={caseStudies} />
        </section>
      ) : null}

      {/* Selected builds */}
      <section className="mt-14" aria-labelledby="builds-heading">
        <h2
          id="builds-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          Selected builds
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {WEB_PROJECT_GROUPS.map((g) => (
            <div key={g.group} className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <p
                className="text-lg font-normal"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                {g.group}
              </p>
              <p
                className="mt-1 text-sm leading-relaxed"
                style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
              >
                {g.description}
              </p>
              <ul className="mt-3 space-y-0.5">
                {(expanded[g.group] ? g.items : g.items.slice(0, 3)).map((it) => (
                  <li key={it.name}>
                    <a
                      href={it.url}
                      target={it.url.startsWith('http') ? '_blank' : undefined}
                      rel={it.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1 py-1 sm:py-0.5 text-[13px] hover:text-[var(--accent-rose)]"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
                    >
                      {it.name}
                      <ArrowUpRight className="size-3" />
                    </a>
                  </li>
                ))}
                {g.items.length > 3 ? (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setExpanded((prev) => ({ ...prev, [g.group]: !prev[g.group] }));
                      }}
                      aria-expanded={Boolean(expanded[g.group])}
                      className="-ml-1 inline-flex items-center gap-1 px-1 py-1.5 text-[12px] transition-colors hover:text-[var(--ink)] cursor-pointer"
                      style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                    >
                      {expanded[g.group] ? 'Show less' : `+ ${String(g.items.length - 3)} more`}
                      <ChevronDown
                        className="size-3 transition-transform"
                        style={{ transform: expanded[g.group] ? 'rotate(180deg)' : undefined }}
                      />
                    </button>
                  </li>
                ) : null}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <p
        className="mt-14 text-sm"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
      >
        {EDUCATION_DATA.institution} · {EDUCATION_DATA.degrees.join(' & ')} ·{' '}
        {EDUCATION_DATA.year}
      </p>

      <p
        className="mt-3 text-sm italic"
        style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
      >
        Off the clock, he writes late-night notes and poems.{' '}
        <Link
          href="/blogs"
          className="underline underline-offset-4 hover:text-[var(--accent-rose)]"
          style={{ color: 'var(--ink-soft)' }}
        >
          Read some →
        </Link>
      </p>

      {/* Reach */}
      <section
        id="reach"
        className="mt-16 scroll-mt-24 border-t pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
        style={{ borderColor: 'var(--border)' }}
        aria-labelledby="reach-heading"
      >
        <div className="lg:col-span-4 space-y-2">
          <h2
            id="reach-heading"
            className="text-3xl font-normal tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            Talk to Calum
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
          >
            Straight to his inbox. Sign in with a one-time magic key so he can
            reply to you — no account, no password.
          </p>
        </div>
        <div className="lg:col-span-8">
          <ContactForm defaultTopic="work" />
        </div>
      </section>
    </main>
  );
}
