'use client';

import React from 'react';
import Link from 'next/link';
import { FooterCountdown } from './footer-countdown';
import { MementoLogo } from './memento-logo';
import {
  BriefcaseFernIcon,
  MailPetalIcon,
  ReadingLampIcon,
} from '@/components/botanical/botanical-icons';

export function SiteFooter(): React.JSX.Element {
  return (
    <footer
      className="border-t mt-16 sm:mt-20 pt-8 pb-24 sm:py-10 transition-colors duration-300"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
          style={{ color: 'var(--muted)' }}
        >
          <MementoLogo className="size-5 shrink-0 opacity-85" />
          <p
            className="text-[13px] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
          >
            Calum Nguyen · California &amp; Saigon
          </p>
          <FooterCountdown />
        </div>

        <div
          className="-mx-2 sm:mx-0 flex flex-wrap items-center gap-x-1 sm:gap-6 text-[14px] sm:text-[13px] font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
        >
          <Link href="/blogs" className="inline-flex items-center gap-1.5 px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            <ReadingLampIcon className="size-3.5 opacity-80" />
            <span>Writing</span>
          </Link>
          <Link href="/work" className="inline-flex items-center gap-1.5 px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            <BriefcaseFernIcon className="size-3.5 opacity-80" />
            <span>Work</span>
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-1.5 px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            <MailPetalIcon className="size-3.5 opacity-80" />
            <span>Contact</span>
          </Link>
          <Link href="/activism" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Activism
          </Link>
          <Link href="/hobbies" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Off the clock
          </Link>
          <Link href="/accessibility" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Accessibility
          </Link>
          <Link href="/privacy" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
