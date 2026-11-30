'use client';

import React from 'react';
import Link from 'next/link';
import { MementoLogo } from './memento-logo';

export function SiteFooter(): React.JSX.Element {
  return (
    <footer
      className="border-t mt-16 sm:mt-20 pt-8 pb-24 sm:py-10 transition-colors duration-300"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div
          className="flex items-center gap-2.5"
          style={{ color: 'var(--muted)' }}
        >
          <MementoLogo className="size-5 shrink-0 opacity-80" />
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
          <Link href="/blogs" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Writing
          </Link>
          <Link href="/about" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Work
          </Link>
          <Link href="/contact" className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors">
            Contact
          </Link>
          <Link
            href="/write"
            className="px-2 py-2 sm:p-0 hover:text-[var(--ink)] transition-colors opacity-75"
          >
            Author
          </Link>
        </div>
      </div>
    </footer>
  );
}
