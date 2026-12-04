'use client';

import React from 'react';
import Link from 'next/link';
import { FooterCountdown } from './footer-countdown';
import { MementoLogo } from './memento-logo';
import {
  BriefcaseFernIcon,
  MailPetalIcon,
  PressedFlowerIcon,
  ReadingLampIcon,
  VerseSprigIcon,
} from '@/components/botanical/botanical-icons';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

const LINKS = [
  { href: '/blogs', label: 'Writing', Icon: ReadingLampIcon },
  { href: '/work', label: 'Work', Icon: BriefcaseFernIcon },
  { href: '/contact', label: 'Contact', Icon: MailPetalIcon },
  { href: '/activism', label: 'Activism', Icon: VerseSprigIcon },
  { href: '/hobbies', label: 'Off the clock', Icon: PressedFlowerIcon },
];

/**
 * Brand and countdown, then the doors (a tidy two-column grid on phones, a
 * row under the brand on tablets, beside it on wide screens), then the small print.
 */
export function SiteFooter(): React.JSX.Element {
  return (
    <footer
      className="border-t mt-16 sm:mt-20 pt-8 pb-28 sm:pt-10 sm:pb-10 transition-colors duration-300"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex shrink-0 items-center gap-3">
            <MementoLogo className="size-8 shrink-0 opacity-85" />
            <div className="min-w-0">
              <p className="text-[14px] font-medium" style={{ ...ui, color: 'var(--ink-soft)' }}>
                Calum Nguyen
              </p>
              <p className="text-[12.5px]" style={{ ...ui, color: 'var(--muted)' }}>
                California &amp; Saigon · <FooterCountdown />
              </p>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-3 gap-y-1 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
            {LINKS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                className="-mx-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-[14px] font-medium transition-colors hover:text-[var(--ink)] sm:mx-0 sm:min-h-0 sm:px-0 sm:text-[13px]"
                style={{ ...ui, color: 'var(--muted)' }}
              >
                <Icon className="size-4 shrink-0 opacity-80 sm:size-3.5" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div
          className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4 text-[12px]"
          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          <span>© {new Date().getFullYear()} Calum Nguyen</span>
          <span className="flex items-center gap-4">
            <Link href="/accessibility" className="inline-flex min-h-9 items-center hover:text-[var(--ink)]">
              Accessibility
            </Link>
            <Link href="/privacy" className="inline-flex min-h-9 items-center hover:text-[var(--ink)]">
              Privacy
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
