'use client';

import React from 'react';
import Link from 'next/link';
import { BotanicalLogo } from '@/components/botanical/botanical-logo';
import { VineDivider } from '@/components/botanical/botanical-dividers';
import {
  BriefcaseFernIcon,
  MailPetalIcon,
  ReadingLampIcon,
} from '@/components/botanical/botanical-icons';

export function SiteFooter(): React.JSX.Element {
  return (
    <footer
      className="border-t mt-16 sm:mt-20 pt-6 pb-24 sm:py-10 transition-colors duration-300"
      style={{ borderColor: 'var(--border)' }}
    >
      <VineDivider
        variant="sprig"
        className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-12 pb-6 opacity-80"
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div
          className="flex items-center gap-2.5"
          style={{ color: 'var(--muted)' }}
        >
          <BotanicalLogo variant="mark" className="size-6 shrink-0 opacity-90" />
          <p
            className="text-[13px] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
          >
            Calum Nguyen · California &amp; Saigon
          </p>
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
          <Link href="/accessibility" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Accessibility
          </Link>
        </div>
      </div>
    </footer>
  );
}
