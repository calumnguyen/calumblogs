'use client';

import React, { useCallback, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Eye, X, Play } from 'lucide-react';
import { BriefcaseFernIcon } from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { useVariant } from '@/components/theme/variant-provider';
import { useDialogFocus } from '@/lib/use-dialog-focus';
import { CaseStudyList } from '@/components/work/case-study-list';
import { CASE_STUDIES_PATH, type CaseStudySummary } from '@/lib/case-study-links';
import {
  ARCHIVE_WRITINGS,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  WEB_PROJECT_GROUPS,
} from '@/lib/profile-data';

export type DossierTab = 'overview' | 'education' | 'experience' | 'projects';

interface DossierViewProps {
  initialTab?: DossierTab;
  caseStudies?: CaseStudySummary[];
}

export function DossierView({
  initialTab = 'overview',
  caseStudies = [],
}: DossierViewProps): React.JSX.Element {
  const { variant } = useVariant();
  const isPaper = variant === 'paper';

  const [activeTab, setActiveTab] = useState<DossierTab>(initialTab);
  const [showVideo, setShowVideo] = useState(false);
  const [previewSite, setPreviewSite] = useState<{
    name: string;
    url: string;
  } | null>(null);

  const closePreview = useCallback((): void => {
    setPreviewSite(null);
  }, []);
  const previewRef = useDialogFocus<HTMLDivElement>(previewSite !== null, closePreview);

  const showEducation = activeTab === 'overview' || activeTab === 'education';
  const showExperience = activeTab === 'overview' || activeTab === 'experience';
  const showProjects = activeTab === 'overview' || activeTab === 'projects';

  return (
    <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-6xl rounded-2xl px-5 sm:px-10 lg:px-12 pt-8 sm:pt-12 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Sticky Left Column: Intro + Tabs */}
        <header className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start space-y-5">
          <EditorialReveal delay={0.04} y={10}>
            <span
              className="inline-flex items-center gap-2 text-xs font-medium"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
            >
              <BriefcaseFernIcon className="size-4.5" />
              <span>Separate corner · Work &amp; Education</span>
            </span>
          </EditorialReveal>

          <EditorialReveal delay={0.14}>
            <h1
              className="text-4xl sm:text-5xl font-normal tracking-tight leading-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              Work &amp; Background
            </h1>
          </EditorialReveal>

          <EditorialReveal
            as="p"
            delay={0.26}
            className="text-base leading-relaxed"
          >
            <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              General Manager at El Pollo Loco in California. Calum graduated
              from USC in 2022 and has worked in restaurant training,
              employment settlement administration, and technology.
            </span>
          </EditorialReveal>

          {/* Sub-navigation Tabs */}
          <EditorialReveal delay={0.36} y={8}>
          <div className="flex flex-wrap items-center gap-2 pt-2" role="group" aria-label="Show">
            {(
              [
                { id: 'overview', label: 'All' },
                { id: 'education', label: 'Education' },
                { id: 'experience', label: 'Experience' },
                { id: 'projects', label: 'Projects' },
              ] as { id: DossierTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                  }}
                  aria-pressed={active}
                  className="rounded-full border px-3.5 py-2 sm:py-1 text-xs font-medium transition-all cursor-pointer"
                  style={{
                    fontFamily: 'var(--font-ui)',
                    backgroundColor: active
                      ? 'var(--surface-elevated)'
                      : 'transparent',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border)',
                    color: active ? 'var(--ink)' : 'var(--muted)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          </EditorialReveal>
        </header>

        {/* Right Column: Sections */}
        <div className="lg:col-span-8 space-y-16">
        {/* Education Section */}
        {showEducation ? (
          <section aria-labelledby="edu-heading" className="space-y-6">
            <div
              className="flex items-baseline justify-between border-b pb-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <h2
                id="edu-heading"
                className="text-2xl sm:text-3xl font-normal"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                Education
              </h2>
              <span
                className="text-xs"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                Class of {EDUCATION_DATA.year}
              </span>
            </div>

            <div
              className="rounded-sm border p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <div className="space-y-2.5">
                <p
                  className="text-xs font-medium"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
                >
                  {EDUCATION_DATA.institution}
                </p>
                <ul className="space-y-1.5">
                  {EDUCATION_DATA.degrees.map((deg) => (
                    <li
                      key={deg}
                      className="text-lg sm:text-xl"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    >
                      {deg}
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowVideo((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium cursor-pointer transition-colors hover:border-[var(--border-strong)]"
                    style={{
                      fontFamily: 'var(--font-ui)',
                      borderColor: 'var(--border)',
                      color: 'var(--ink-soft)',
                    }}
                  >
                    <Play className="size-3" />
                    <span>
                      {showVideo
                        ? 'Hide commencement clip'
                        : `Commencement clip (${EDUCATION_DATA.timestampLabel})`}
                    </span>
                  </button>

                  <a
                    href={EDUCATION_DATA.commencementUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs underline underline-offset-4"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                  >
                    YouTube ↗
                  </a>
                </div>
              </div>

              <div
                className="shrink-0 rounded-xl p-2.5 border"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: isPaper
                    ? 'rgba(255,255,255,0.65)'
                    : 'rgba(234, 228, 220, 0.88)',
                }}
              >
                <Image
                  src="/USC-Logo.png"
                  alt="USC Seal"
                  width={96}
                  height={96}
                  className="size-16 sm:size-20 object-contain opacity-90"
                />
              </div>
            </div>

            {showVideo ? (
              <div
                className="overflow-hidden rounded-sm border"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                  <iframe
                    className="absolute inset-0 h-full w-full"
                    src={EDUCATION_DATA.commencementEmbedUrl}
                    title="USC Commencement Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Experience Section */}
        {showExperience ? (
          <section aria-labelledby="exp-heading" className="space-y-6">
            <div
              className="flex items-baseline justify-between border-b pb-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <h2
                id="exp-heading"
                className="text-2xl sm:text-3xl font-normal"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                Experience
              </h2>
              <span
                className="text-xs"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                2015 – Present
              </span>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {EXPERIENCE_DATA.map((item) => (
                <div
                  key={`${item.period}-${item.company}`}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div
                    className="sm:col-span-4 text-xs space-y-0.5"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                  >
                    <p className="font-medium">{item.period}</p>
                    <p className="opacity-80">{item.location}</p>
                  </div>

                  <div className="sm:col-span-8 space-y-1.5">
                    <h3
                      className="text-xl font-normal"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    >
                      {item.role}{' '}
                      <span className="italic" style={{ color: 'var(--accent-rose)' }}>
                        @ {item.company}
                      </span>
                    </h3>
                    <p
                      className="text-sm sm:text-base leading-relaxed"
                      style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                    >
                      {item.summary}
                    </p>
                    {item.highlights ? (
                      <ul className="pt-1 space-y-1">
                        {item.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex gap-2.5 text-sm italic"
                            style={{ color: 'var(--muted)' }}
                          >
                            <span
                              className="mt-[0.7em] h-px w-3 shrink-0 bg-current opacity-60"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Projects Section */}
        {showProjects ? (
          <section aria-labelledby="proj-heading" className="space-y-8">
            <div
              className="flex items-baseline justify-between border-b pb-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <h2
                id="proj-heading"
                className="text-2xl sm:text-3xl font-normal"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                Selected Web Work
              </h2>
              <span
                className="text-xs"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                Built &amp; Managed
              </span>
            </div>

            <div className="space-y-10">
              {WEB_PROJECT_GROUPS.map((group) => (
                <div key={group.group} className="space-y-4">
                  <div>
                    <h3
                      className="text-xl font-normal"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    >
                      {group.group}
                    </h3>
                    <p
                      className="text-sm mt-1"
                      style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
                    >
                      {group.description}
                    </p>
                  </div>

                  <div
                    className="divide-y rounded-sm border px-5"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--surface)',
                    }}
                  >
                    {group.items.map((site) => {
                      const isInternal = site.url.startsWith('/');
                      return (
                        <div
                          key={site.name}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <div className="flex items-baseline gap-2.5">
                            <span
                              className="text-sm sm:text-base font-medium"
                              style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}
                            >
                              {site.name}
                            </span>
                            {site.note ? (
                              <span
                                className="text-xs"
                                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                              >
                                · {site.note}
                              </span>
                            ) : null}
                          </div>

                          <div
                            className="flex items-center gap-3 text-xs font-medium"
                            style={{ fontFamily: 'var(--font-ui)' }}
                          >
                            {!isInternal ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setPreviewSite({ name: site.name, url: site.url });
                                }}
                                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 cursor-pointer transition-colors hover:border-[var(--border-strong)]"
                                style={{
                                  borderColor: 'var(--border)',
                                  color: 'var(--accent)',
                                }}
                              >
                                <Eye className="size-3" />
                                <span>Preview</span>
                              </button>
                            ) : null}

                            {isInternal ? (
                              <Link
                                href={site.url}
                                className="inline-flex items-center gap-1 underline underline-offset-4"
                                style={{ color: 'var(--ink-soft)' }}
                              >
                                <span>Read case</span>
                                <ArrowUpRight className="size-3" />
                              </Link>
                            ) : (
                              <a
                                href={site.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 underline underline-offset-4"
                                style={{ color: 'var(--ink-soft)' }}
                              >
                                <span>Visit</span>
                                <ArrowUpRight className="size-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {caseStudies.length > 0 ? (
              <div className="pt-4 space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <h3
                    className="text-xl font-normal"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  >
                    Case studies
                  </h3>
                  <Link
                    href={CASE_STUDIES_PATH}
                    className="text-[13px] hover:text-[var(--ink)]"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                  >
                    All →
                  </Link>
                </div>
                <CaseStudyList items={caseStudies} />
              </div>
            ) : null}

            <div className="pt-4 space-y-3">
              <h3
                className="text-xl font-normal"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                Earlier technical notes
              </h3>
              <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {ARCHIVE_WRITINGS.map((note) => (
                  <li key={note.slug} style={{ borderColor: 'var(--border)' }}>
                    <Link
                      href={`/blogs/${note.slug}`}
                      className="group flex items-baseline justify-between gap-4 py-3 text-sm transition-colors"
                    >
                      <span
                        className="group-hover:text-[var(--accent-rose)] transition-colors"
                        style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                      >
                        {note.title}
                      </span>
                      <span
                        className="shrink-0 text-xs"
                        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                      >
                        {note.year} →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
        </div>
      </div>

      {/* On-demand Live Preview Modal */}
      {previewSite ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${previewSite.name}`}
          onClick={() => {
            setPreviewSite(null);
          }}
        >
          <div
            ref={previewRef}
            className="w-full max-w-5xl overflow-hidden rounded-sm border shadow-2xl"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-strong)',
            }}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="text-xs font-medium"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}
                >
                  {previewSite.name}
                </span>
                <a
                  href={previewSite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs underline underline-offset-4"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
                >
                  Open in new tab <ArrowUpRight className="size-3" />
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreviewSite(null);
                }}
                className="rounded-full p-1.5 cursor-pointer hover:opacity-75"
                style={{ color: 'var(--ink)' }}
                aria-label="Close preview"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="h-[70vh] w-full bg-white">
              <iframe
                src={previewSite.url}
                title={`Live preview of ${previewSite.name}`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
