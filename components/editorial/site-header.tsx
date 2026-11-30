'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAudience } from '@/components/audience/audience-provider';
import { AudienceSwitch } from '@/components/audience/audience-switch';
import { AccountButton } from '@/components/account/account-button';
import { AUDIENCE_HOME, type Audience } from '@/lib/audience';
import { MementoLogo } from './memento-logo';

interface NavItem {
  label: string;
  href: string;
  match: (pathname: string) => boolean;
}

const WRITING: NavItem = {
  label: 'Writing',
  href: '/blogs',
  match: (p) => p.startsWith('/blogs'),
};
const WORK: NavItem = {
  label: 'Work',
  href: '/about',
  match: (p) =>
    p.startsWith('/about') ||
    p.startsWith('/edu') ||
    p.startsWith('/professional') ||
    p.startsWith('/webdev'),
};
const CONTACT: NavItem = {
  label: 'Contact',
  href: '/contact',
  match: (p) => p.startsWith('/contact'),
};

/** Each path gets only the doors it needs. */
function navFor(audience: Audience | null | undefined, pathname: string): NavItem[] {
  switch (audience) {
    case 'reader':
      return [{ ...WRITING, label: 'Reading room' }, CONTACT];
    case 'recruiter':
      return [
        { label: 'Overview', href: '/work', match: (p) => p.startsWith('/work') },
        { ...WORK, label: 'Background' },
        CONTACT,
      ];
    case 'contact':
      return [];
    case 'all':
      return [WRITING, WORK, CONTACT];
    default:
      // First visit: the welcome screen stands alone.
      return pathname === '/' ? [] : [WRITING, WORK, CONTACT];
  }
}

export function SiteHeader(): React.JSX.Element {
  const pathname = usePathname();
  const { audience } = useAudience();
  const items = navFor(audience, pathname);

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-300"
      style={{
        backgroundColor: 'var(--header-bg)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 sm:px-10 lg:px-12 py-4">
        <Link
          // Straight to this visitor's own page: skips the `/` redirect, which
          // the router may have prefetched under an earlier choice.
          href={audience ? AUDIENCE_HOME[audience] : '/'}
          className="flex items-center gap-2.5 shrink-0 transition-opacity hover:opacity-75"
          style={{ color: 'var(--ink)' }}
        >
          <MementoLogo className="size-6 shrink-0" />
          <span
            className="text-xl sm:text-2xl italic tracking-tight"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
          >
            memento-mori
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6">
          {items.length > 0 ? (
            <nav className="flex items-center gap-4 sm:gap-6" aria-label="Primary">
              {items.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="py-1 text-sm font-medium whitespace-nowrap transition-colors duration-200 hover:text-[var(--ink)]"
                    style={{
                      fontFamily: 'var(--font-ui)',
                      color: active ? 'var(--ink)' : 'var(--muted)',
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : null}
          <AudienceSwitch />
          <AccountButton />
        </div>
      </div>
    </header>
  );
}
