'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAudience } from '@/components/audience/audience-provider';
import { AudienceSwitch } from '@/components/audience/audience-switch';
import { AccountButton } from '@/components/account/account-button';
import { AUDIENCE_HOME, type Audience } from '@/lib/audience';
import { useScrollHide } from '@/lib/use-scroll-hide';
import { MementoLogo } from './memento-logo';
import {
  BriefcaseFernIcon,
  CompassMossIcon,
  MailPetalIcon,
  ReadingLampIcon,
} from '@/components/botanical/botanical-icons';

interface NavItem {
  label: string;
  href: string;
  match: (pathname: string) => boolean;
  icon: 'writing' | 'work' | 'overview' | 'contact';
}

const WRITING: NavItem = {
  label: 'Writing',
  href: '/blogs',
  match: (p) => p.startsWith('/blogs'),
  icon: 'writing',
};
function isBackground(p: string): boolean {
  return (
    p.startsWith('/about') ||
    p.startsWith('/edu') ||
    p.startsWith('/professional') ||
    p.startsWith('/webdev')
  );
}

const WORK: NavItem = {
  label: 'Work',
  href: '/about',
  match: (p) => p.startsWith('/work') || isBackground(p),
  icon: 'work',
};
const CONTACT: NavItem = {
  label: 'Contact',
  href: '/contact',
  match: (p) => p.startsWith('/contact'),
  icon: 'contact',
};
/** Each path gets only the doors it needs. */
function navFor(audience: Audience | null | undefined, pathname: string): NavItem[] {
  switch (audience) {
    case 'reader':
      return [{ ...WRITING, label: 'Reading room' }, CONTACT];
    case 'recruiter':
      return [
        { label: 'Overview', href: '/work', match: (p) => p.startsWith('/work'), icon: 'overview' },
        { ...WORK, label: 'Background', match: isBackground },
        CONTACT,
      ];
    case 'contact':
    case 'activism':
    case 'hobbies':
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
  // Fade the nav's edge only when it truly overflows (narrow phones).
  const navRef = useRef<HTMLElement>(null);
  const [navOverflows, setNavOverflows] = useState(false);
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    // Measure the links themselves so the fade's own padding can't keep it on.
    const check = (): void => {
      const last = el.lastElementChild;
      if (!last) return;
      // Where the last link's text ends (its tap padding may hang over).
      const contentRight =
        last.getBoundingClientRect().right -
        parseFloat(getComputedStyle(last).paddingRight) -
        el.getBoundingClientRect().left +
        el.scrollLeft;
      setNavOverflows(contentRight > el.clientWidth + 1);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    // Web fonts change the links' widths once they arrive.
    void document.fonts.ready.then(check);
    return () => {
      ro.disconnect();
    };
  }, [items.length]);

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
        Phones: row 1 = logo, "Here as" and account; row 2 = the nav as an
        even tab bar (icon over label). From `sm` up it all sits on one line.
      */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2.5 sm:gap-x-6 gap-y-1 px-5 sm:px-10 lg:px-12 pt-2.5 pb-1.5 sm:py-4">
        <Link
          // Straight to this visitor's own page: skips the `/` redirect, which
          // the router may have prefetched under an earlier choice.
          href={audience ? AUDIENCE_HOME[audience] : '/'}
          className="order-1 mr-auto flex min-w-0 items-center gap-2.5 py-1 transition-opacity hover:opacity-75"
          style={{ color: 'var(--ink)' }}
        >
          <MementoLogo className="size-6 shrink-0" />
          <span
            className="text-lg min-[360px]:text-xl sm:text-2xl italic tracking-tight whitespace-nowrap"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
          >
            memento-mori
          </span>
        </Link>

        <div className="order-2 shrink-0 sm:order-4">
          <AudienceSwitch />
        </div>

        <div className="order-3 flex shrink-0 items-center sm:order-5">
          <AccountButton />
        </div>

        <div className="order-4 flex w-full min-w-0 items-center sm:order-3 sm:w-auto">
          {items.length > 0 ? (
            <nav
              ref={navRef}
              className={`flex min-w-0 flex-1 items-stretch gap-1 overflow-x-auto [scrollbar-width:none] sm:flex-none sm:items-center sm:gap-6 sm:overflow-visible ${
                navOverflows
                  ? 'pr-5 [mask-image:linear-gradient(to_right,#000_calc(100%-1.25rem),transparent)] sm:pr-0 sm:[mask-image:none]'
                  : ''
              }`}
              aria-label="Primary"
            >
              {items.map((item) => {
                const active = item.match(pathname);
                const NavIcon =
                  item.icon === 'writing'
                    ? ReadingLampIcon
                    : item.icon === 'work'
                      ? BriefcaseFernIcon
                      : item.icon === 'overview'
                        ? CompassMossIcon
                        : MailPetalIcon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    // Phones: icon above a short label, like a tab bar, so
                    // icons never crowd the words. Larger screens: inline.
                    className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[11.5px] leading-none font-medium whitespace-nowrap transition-colors duration-200 hover:text-[var(--ink)] sm:flex-none sm:flex-row sm:gap-1.5 sm:rounded-none sm:px-0 sm:py-1 sm:text-sm sm:leading-normal ${
                      active ? 'max-sm:bg-[color-mix(in_srgb,var(--ink)_9%,transparent)]' : ''
                    }`}
                    style={{
                      fontFamily: 'var(--font-ui)',
                      color: active ? 'var(--ink)' : 'var(--muted)',
                    }}
                  >
                    <NavIcon className="size-[18px] sm:size-4 opacity-85" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>
      </div>
    </header>
  );
}
