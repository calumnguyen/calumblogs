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
  { value: '3', label: 'working languages — English, Vietnamese, French' },
  { value: "USC '22", label: 'Philosophy, Politics & Law · French' },
];

interface Industry {
  name: string;
  /** Where the experience comes from. */
  where: string;
  detail: string;
  link?: { label: string; href: string };
  Icon: LucideIcon;
}

const INDUSTRIES: Industry[] = [
  {
    name: 'Quick Service Restaurants',
    where: "El Pollo Loco, Lee's Sandwiches, McDonald's (2015 to 2025)",
    detail:
      'Ten years from shift manager to general manager. At El Pollo Loco he ran two locations with 50+ staff, owned the P&L and COGS, sped up service times, and won the Technology Ambassador Award at the 2024 GM Conference. ServSafe certified Food Protection Manager.',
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
      'Licensed pharmacy technician (California State Board of Pharmacy) and PTCB nationally certified. Worked alongside the pharmacy manager on 150+ prescriptions a week, then helped Vietnamese- and English-speaking Oregonians apply for health insurance and food benefits.',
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
    title: 'Evaluating P&L and business health',
    detail:
      'Owned P&L and COGS for two El Pollo Loco locations, and wrote case studies on labor cost, overtime and sales for Lee’s Sandwiches.',
  },
  {
    title: 'People coaching & development',
    detail:
      'Corporate trainer between Lee’s Sandwiches HQ and its stores. Two of his team followed him to his next job to keep learning from him.',
  },
  {
    title: 'People management',
    detail:
      'Led 50+ employees as a general manager, and 32-person crews before that. At least 12 of his employees named him “Best Manager Ever.”',
  },
  {
    title: 'Limiting liability in employment matters',
    detail:
      'Negotiated and executed 300+ employment settlements at a labor law firm, then kept two restaurants compliant day to day.',
  },
  {
    title: 'Reducing employee turnover',
    detail:
      '“Take care of your team, and your team will take care of your guests.” Clear training, fair schedules and coaching, so good people stay.',
  },
];

const CREDENTIALS: { name: string; by: string; when: string; id?: string; verifyUrl?: string }[] = [
  { name: 'Technology Ambassador Award', by: 'El Pollo Loco GM Conference', when: '2024' },
  { name: 'Food Protection Manager', by: 'ServSafe', when: '2023 to 2028', id: '23189657' },
  {
    name: 'Pharmacy Technician License',
    by: 'California State Board of Pharmacy',
    when: '2019 to 2021',
    id: 'TCH 174996',
    verifyUrl: 'https://search.dca.ca.gov/details/7200/TCH/174996/cc162d79f710f6593ffa9777af37ba7a',
  },
  { name: 'National Pharmacy Technician Certification', by: 'PTCB', when: '2019 to 2023', id: '30098646' },
  { name: 'Health Care Career Scholarship', by: 'Kaiser Permanente', when: '2018' },
  { name: 'Salutatorian', by: 'Sunset High School', when: '2018' },
  { name: 'Beat the Odds Scholarship', by: 'Stand for Children Oregon', when: '2017' },
];

/** "I'm hiring": who he is, the fields he knows, what he's best at. */
export function RecruiterView(): React.JSX.Element {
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
          {INDUSTRIES.map(({ name, where, detail, link, Icon }) => (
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

      {/* Expert at */}
      <section className="mt-14" aria-labelledby="expert-heading">
        <h2
          id="expert-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          Expert at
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

      {/* Licenses & recognition */}
      <section className="mt-14" aria-labelledby="credentials-heading">
        <h2
          id="credentials-heading"
          className="mb-4 text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
        >
          Licenses &amp; recognition
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t" style={{ borderColor: 'var(--border)' }}>
          {CREDENTIALS.map((c) => (
            <li key={c.name} className="flex items-baseline justify-between gap-4 border-b py-3.5" style={{ borderColor: 'var(--border)' }}>
              <span className="min-w-0">
                <span className="block text-[16px] leading-snug" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                  {c.name}
                </span>
                <span className="block text-[12.5px]" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
                  {c.by}
                </span>
                {c.id ? (
                  <span className="block text-[12px] tabular-nums" style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}>
                    ID {c.id}
                  </span>
                ) : null}
                {c.verifyUrl ? (
                  <a
                    href={c.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 py-1.5 text-[12.5px] underline underline-offset-4"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}
                  >
                    Verify with the state board <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                ) : null}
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
          Recommended by a CFO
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
            <span style={{ color: 'var(--ink)' }}>Nik Rupp</span>, CFO/EVP Finance, Papa Murphy’s International ·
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
