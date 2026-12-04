'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Inbox, Mail, Music2, PenLine, Quote } from 'lucide-react';

export type AuthorSection = 'writing' | 'inbox' | 'mail' | 'crush' | 'hobbies' | 'quotes';

const SECTIONS: { id: AuthorSection; href: string; label: string; Icon: typeof PenLine }[] = [
  { id: 'writing', href: '/write', label: 'Writing', Icon: PenLine },
  { id: 'inbox', href: '/write/inbox', label: 'Inbox', Icon: Inbox },
  { id: 'mail', href: '/write/mail', label: 'Mail', Icon: Mail },
  { id: 'crush', href: '/write/crush', label: 'Crush', Icon: Heart },
  { id: 'hobbies', href: '/write/hobbies', label: 'Hobbies', Icon: Music2 },
  { id: 'quotes', href: '/write/quotes', label: 'Quotes', Icon: Quote },
];

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

/** Unread count for the Inbox switch when the inbox itself isn't open. */
function useUnreadCount(enabled: boolean): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void fetch('/api/admin/inbox', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<{ messages?: { read: boolean; archived?: boolean }[] }>) : null))
      .then((data) => {
        if (alive && data?.messages) setCount(data.messages.filter((m) => !m.read && !m.archived).length);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [enabled]);
  return count;
}

/** The author room: one switch for each section, each its own page. */
export function AuthorShell({
  section,
  unread,
  children,
}: {
  section: AuthorSection;
  /** Pass when the page already has the inbox loaded. */
  unread?: number;
  children: React.ReactNode;
}): React.JSX.Element {
  const fetched = useUnreadCount(unread === undefined);
  const count = unread ?? fetched;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 sm:px-10 pt-6 sm:pt-10 pb-10 sm:pb-16">
      <nav aria-label="Author room" className="-mx-4 mb-7 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div
          className="flex w-max min-w-full gap-0.5 sm:gap-1 rounded-full border p-1"
          style={{ ...ui, borderColor: 'var(--border)' }}
        >
          {SECTIONS.map(({ id, href, label, Icon }) => {
            const active = id === section;
            return (
              <Link
                key={id}
                href={href}
                aria-current={active ? 'page' : undefined}
                className="flex min-h-11 flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] sm:text-sm font-medium transition-colors hover:text-[var(--ink)]"
                style={{
                  backgroundColor: active ? 'var(--ink)' : undefined,
                  color: active ? 'var(--bg)' : 'var(--muted)',
                }}
              >
                <Icon className="size-4 shrink-0 max-sm:hidden" aria-hidden="true" />
                <span>{label}</span>
                {id === 'inbox' && count > 0 ? (
                  <span
                    className="min-w-[1.125rem] shrink-0 rounded-full px-1 text-center text-[11px] leading-[1.125rem] tabular-nums"
                    style={{
                      backgroundColor: active ? 'var(--bg)' : 'color-mix(in srgb, var(--accent-rose) 22%, transparent)',
                      color: 'var(--ink)',
                    }}
                  >
                    {count}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
      {children}
    </main>
  );
}

/** A section's title row: heading on the left, its main action on the right. */
export function AuthorHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-medium" style={{ ...ui, color: 'var(--accent)' }}>
            {eyebrow}
          </p>
        ) : null}
        <h1
          className="mt-1 text-[1.7rem] sm:text-4xl leading-tight tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          {title}
        </h1>
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2 pt-1">{action}</div> : null}
    </div>
  );
}

export const primaryAction =
  'inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-opacity hover:opacity-90 cursor-pointer';
