'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAudience } from '@/components/audience/audience-provider';
import { AudienceSwitch } from '@/components/audience/audience-switch';
import { AccountButton } from '@/components/account/account-button';
import { AUDIENCE_HOME, type Audience } from '@/lib/audience';
import { useScrollHide } from '@/lib/use-scroll-hide';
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
  // On phones the header tucks away while reading and returns on scroll up.
  const tucked = useScrollHide();

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md transition-[transform,background-color,border-color] duration-300 ease-out"
      data-tucked={tucked ? 'true' : undefined}
      style={{
        transform: tucked ? 'translateY(-100%)' : undefined,
        backgroundColor: 'var(--header-bg)',
        borderColor: 'var(--border)',
      }}
    >
      {/*
        Phones: row 1 = logo + account, row 2 = nav (scrolls if it must) +
        "Here as". From `sm` up it all sits on one line.
      */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 sm:gap-x-6 gap-y-0.5 px-5 sm:px-10 lg:px-12 pt-2.5 pb-1 sm:py-4">
        <Link
          // Straight to this visitor's own page: skips the `/` redirect, which
          // the router may have prefetched under an earlier choice.
          href={audience ? AUDIENCE_HOME[audience] : '/'}
          className="order-1 mr-auto flex min-w-0 items-center gap-2.5 py-1 transition-opacity hover:opacity-75"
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

        <div className="order-2 flex shrink-0 items-center sm:order-4">
          <AccountButton />
        </div>

        <div className="order-3 flex w-full min-w-0 items-center gap-3 sm:w-auto sm:gap-6">
          {items.length > 0 ? (
            <nav
              className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto pr-6 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)] sm:flex-none sm:gap-6 sm:overflow-visible sm:pr-0 sm:[mask-image:none]"
              aria-label="Primary"
            >
              {items.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className="-mx-1.5 px-1.5 py-2.5 sm:mx-0 sm:px-0 sm:py-1 text-sm font-medium whitespace-nowrap transition-colors duration-200 hover:text-[var(--ink)]"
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
          <div className="ml-auto shrink-0 sm:ml-0">
            <AudienceSwitch />
          </div>
        </div>
      </div>
    </header>
  );
}
