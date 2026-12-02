'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Pill,
  Quote,
  Scale,
  Sparkles,
  UtensilsCrossed,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import {
  BriefcaseFernIcon,
  MailPetalIcon,
} from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';

const FACTS: { value: string; label: string }[] = [
  { value: '8+', label: 'companies running on infrastructure he built' },
  { value: '50+', label: 'staff led as a general manager, P&L owner' },
  { value: '3', label: 'working languages: English, Vietnamese, French' },
  { value: "USC '22", label: 'Philosophy, Politics & Law · French' },
];

interface Industry {
  name: string;
  /** Where the experience comes from. */
  where: string;
  detail: string;
  credentials?: { name: string; detail: string; verifyUrl?: string }[];
  link?: { label: string; href: string };
  Icon: LucideIcon;
}

const INDUSTRIES: Industry[] = [
  {
    name: 'Quick Service Restaurants',
    where: "El Pollo Loco, Lee's Sandwiches, McDonald's",
    detail:
      'Calum worked his way from shift manager to general manager. At El Pollo Loco, he managed four locations in total, led more than 50 employees, and improved service times.',
    credentials: [
      { name: 'ServSafe Food Protection Manager', detail: 'Jan 2023 to Jan 2028 · ID 23189657' },
    ],
    link: { label: 'Read the case studies', href: '/work/case-studies' },
    Icon: UtensilsCrossed,
  },
  {
    name: 'Employment Law',
    where: 'Abramson Labor Group (2022) · B.A. Philosophy, Politics & Law, USC',
    detail:
      'Managed pre-litigation settlements for 40+ cases a month: redlined agreements, negotiated terms with opposing counsel, and executed 300+ settlement agreements worth more than $500,000.',
    Icon: Scale,
  },
  {
    name: 'Pharmacy, Medicine & Health',
    where: 'Walgreens (2016 to 2018), Oregon Department of Human Services (2020 to 2021)',
    detail:
      'At Walgreens, Calum worked with the pharmacy manager to fill more than 150 prescriptions a week. At Oregon DHS, he helped people apply for health coverage and food assistance in Vietnamese and English.',
    credentials: [
      {
        name: 'California Pharmacy Technician License',
        detail: 'California State Board of Pharmacy · Oct 2019 to Jun 2021 · TCH 174996',
        verifyUrl: 'https://search.dca.ca.gov/details/7200/TCH/174996/cc162d79f710f6593ffa9777af37ba7a',
      },
      {
        name: 'National Pharmacy Technician Certification',
        detail: 'PTCB · May 2019 to May 2023 · ID 30098646',
      },
    ],
    Icon: Pill,
  },
  {
    name: 'Creative & Event Planning',
    where: 'March for Our Lives Portland (2018 to 2020), MAG Jeunes LGBT+ Paris (2021)',
    detail:
      'Co-organized a march of 10,000+ people: logistics with 10 student leaders, outreach to about 185 organizations, town halls planned with 20 elected officials, and talks at 8 schools. In Paris, ran marketing and a €10k ad budget.',
    link: { label: 'Enough is Enough', href: '/activism' },
    Icon: Sparkles,
  },
  {
    name: 'Management & Systems Consulting',
    where: 'Lumina Trading LLC (2025 to present), Sutygon (2020 to 2021)',
    detail:
      'Co-founded Lumina and built its CRM in-house instead of paying for Salesforce. Its 10+ sites, grown on organic search alone, brought in 1,300+ applications and 20+ five-star reviews in 2025. Earlier, as Head of Growth at Sutygon, launched a loyalty program that added about 1,800 members.',
    link: { label: 'Full background', href: '/about' },
    Icon: Workflow,
  },
];

const EXPERTISE: { title: string; detail: string }[] = [
  {
    title: 'Reading a restaurant P&L',
    detail:
      'At El Pollo Loco, he was responsible for profit and loss and the cost of goods sold across the four stores he managed over time. At Lee’s Sandwiches, he studied how sales, labor costs, and overtime varied by store.',
  },
  {
    title: 'Developing managers and store teams',
    detail:
      'Coaching new managers and developing store teams are part of Calum’s job as a general manager. At Lee’s Sandwiches, he did that work as a corporate trainer, working directly with store teams.',
  },
  {
    title: 'Running restaurant shifts',
    detail:
      'He led more than 50 employees as a general manager. Earlier, at McDonald’s, he led a 32-person crew and trained staff while running daily service.',
  },
  {
    title: 'Employment settlements and store compliance',
    detail:
      'At Abramson Labor Group, he negotiated terms and handled more than 300 employment settlement agreements. At El Pollo Loco, compliance was part of running each store day to day.',
  },
  {
    title: 'Helping good people stay',
    detail:
      'His approach to retention starts with clear training, fair schedules, and regular coaching.',
  },
];

const RECOGNITION = [
  { name: 'Technology Ambassador Award', by: 'El Pollo Loco GM Conference', when: '2024' },
  { name: 'Health Care Career Scholarship', by: 'Kaiser Permanente', when: '2018' },
  { name: 'Salutatorian', by: 'Sunset High School', when: '2018' },
  { name: 'Beat the Odds Scholarship', by: 'Stand for Children Oregon', when: '2017' },
];

/** "I'm hiring": who he is, the fields he knows, what he's best at. */
export function RecruiterView(): React.JSX.Element {
  return (
    <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-4xl rounded-2xl px-5 sm:px-10 pt-8 sm:pt-12 pb-10">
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
            infrastructure for 8+ companies. His experience running restaurants,
            from managing the P&amp;L to hiring and training staff, shapes the
            software he builds for people doing the work.
          </span>
        </EditorialReveal>

        <EditorialReveal delay={0.48} y={10}>
          <div className="flex flex-wrap items-center gap-3 pt-2" style={{ fontFamily: 'var(--font-ui)' }}>
            <Link
              href="/contact"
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
              href="https://www.linkedin.com/in/calum-nguyen/"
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

      {/* Industries */}
      <section className="mt-14" aria-labelledby="industries-heading">
        <h2
          id="industries-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          Industries
        </h2>
        <ul className="border-t" style={{ borderColor: 'var(--border)' }}>
          {INDUSTRIES.map(({ name, where, detail, credentials, link, Icon }) => (
            <li
              key={name}
              className="grid grid-cols-[auto_1fr] gap-x-3 sm:gap-x-4 border-b py-5"
              style={{ borderColor: 'var(--border)' }}
            >
              <Icon
                className="mt-1 size-[18px] shrink-0"
                style={{ color: 'var(--accent)' }}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3
                  className="text-xl leading-snug tracking-tight"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                >
                  {name}
                </h3>
                <p className="mt-0.5 text-[12.5px]" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
                  {where}
                </p>
                <p
                  className="mt-2 text-[15px] sm:text-base leading-relaxed"
                  style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                >
                  {detail}
                </p>
                {credentials ? (
                  <ul className="mt-4 space-y-3 border-l pl-3" style={{ borderColor: 'var(--border-strong)', fontFamily: 'var(--font-ui)' }}>
                    {credentials.map((credential) => (
                      <li key={credential.name} className="text-[13px] leading-relaxed">
                        <p className="font-medium" style={{ color: 'var(--ink)' }}>{credential.name}</p>
                        <p style={{ color: 'var(--muted)' }}>{credential.detail}</p>
                        {credential.verifyUrl ? (
                          <a
                            href={credential.verifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 py-1.5 underline underline-offset-4"
                            style={{ color: 'var(--ink)' }}
                          >
                            Verify with the state board <ArrowUpRight className="size-3" aria-hidden="true" />
                          </a>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {link ? (
                  <Link
                    href={link.href}
                    className="mt-1 inline-flex items-center gap-1 py-2 text-[13px] underline underline-offset-4"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}
                  >
                    {link.label} <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Expertise */}
      <section className="mt-14" aria-labelledby="expert-heading">
        <h2
          id="expert-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          What Calum does well
        </h2>
        <ol className="border-t" style={{ borderColor: 'var(--border)' }}>
          {EXPERTISE.map((item, i) => (
            <li
              key={item.title}
              className="grid grid-cols-[auto_1fr] gap-x-4 border-b py-5"
              style={{ borderColor: 'var(--border)' }}
            >
              <span
                className="w-6 pt-1 text-[13px] tabular-nums"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3
                  className="text-lg sm:text-xl leading-snug tracking-tight"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                >
                  {item.title}
                </h3>
                <p
                  className="mt-1.5 text-[15px] sm:text-base leading-relaxed"
                  style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                >
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Recognition */}
      <section className="mt-14" aria-labelledby="recognition-heading">
        <h2
          id="recognition-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          Recognition
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t" style={{ borderColor: 'var(--border)' }}>
          {RECOGNITION.map((c) => (
            <li key={c.name} className="flex items-baseline justify-between gap-4 border-b py-3.5" style={{ borderColor: 'var(--border)' }}>
              <span className="min-w-0">
                <span className="block text-[16px] leading-snug" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                  {c.name}
                </span>
                <span className="block text-[12.5px]" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
                  {c.by}
                </span>
              </span>
              <span className="shrink-0 text-[12.5px] tabular-nums" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
                {c.when}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Recommendation */}
      <section className="mt-14" aria-labelledby="rec-heading">
        <h2
          id="rec-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          Recommendation
        </h2>
        <figure className="border-l-2 pl-5 sm:pl-6" style={{ borderColor: 'var(--accent-rose)' }}>
          <Quote className="size-5" style={{ color: 'var(--accent-rose)' }} aria-hidden="true" />
          <blockquote
            className="mt-3 space-y-3 text-lg sm:text-xl italic leading-relaxed"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
          >
            <p>
              “Whenever I have worked with Calum he has always brought great drive and professionalism and
              always approached tasks with a high degree of energy and enthusiasm.”
            </p>
            <p>
              “Any organization would be very blessed to have Calum join them, as he combines seamlessly the
              elements of technical acumen, motivation and interpersonal skills needed to help drive success.”
            </p>
          </blockquote>
          <figcaption className="mt-4 text-[13px]" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
            <span style={{ color: 'var(--ink)' }}>Nik R.</span>, Former CFO at Papa Murphy’s International ·
            LinkedIn recommendation, February 2021
          </figcaption>
        </figure>
        <a
          href="https://www.linkedin.com/in/calum-nguyen/details/recommendations/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-full border px-5 text-sm font-medium transition-colors hover:border-[var(--border-strong)]"
          style={{ fontFamily: 'var(--font-ui)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
        >
          Read the full letter on LinkedIn <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}
