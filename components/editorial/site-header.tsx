'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { VariantSwitcher } from '@/components/theme/variant-switcher';
import { MementoLogo } from './memento-logo';

interface NavItem {
  label: string;
  href: string;
  match: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Blog',
    href: '/',
    match: (p) => p === '/' || p.startsWith('/blogs'),
  },
  {
    label: 'Work',
    href: '/about',
    match: (p) =>
      p.startsWith('/about') ||
      p.startsWith('/edu') ||
      p.startsWith('/professional') ||
      p.startsWith('/webdev'),
  },
  {
    label: 'Contact',
    href: '/contact',
    match: (p) => p.startsWith('/contact'),
  },
];

export function SiteHeader(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-300"
      style={{
        backgroundColor: 'var(--header-bg)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 sm:px-10 lg:px-12 py-4">
        <Link
          href="/"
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
          <VariantSwitcher />

          <nav className="flex items-center gap-4 sm:gap-6" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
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
        </div>
      </div>
    </header>
  );
}
