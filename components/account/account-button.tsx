'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Inbox, KeyRound, LogOut, Mail, Music2, PenLine, Quote, UserRound } from 'lucide-react';
import { useAccount } from './account-provider';

interface MenuItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  /** Badge means "new", not just a count. */
  alert?: boolean;
}

const iconClass = 'size-4 shrink-0';

export function AccountButton(): React.JSX.Element | null {
  const { email, author, saved, profile, unreadMessages, openSignIn, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (email === undefined) {
    return <span className="inline-block size-7" aria-hidden="true" />;
  }

  if (!email && !author) {
    return (
      <button
        type="button"
        onClick={() => {
          openSignIn();
        }}
        className="-m-2 inline-flex items-center gap-1.5 p-2 sm:m-0 sm:px-0 sm:py-1 text-sm font-medium whitespace-nowrap transition-colors hover:text-[var(--ink)] cursor-pointer"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
        aria-label="Sign in"
      >
        <KeyRound className="size-3.5" aria-hidden="true" />
        <span className="hidden sm:inline" aria-hidden="true">
          Sign in
        </span>
      </button>
    );
  }

  const named = profile.name.trim();
  const initial = author ? 'C' : (named ? named : (email ?? '?')).charAt(0).toUpperCase();

  const items: MenuItem[] = [
    ...(author
      ? [
          { href: '/write', label: 'Writing room', icon: <PenLine className={iconClass} /> },
          { href: '/write/inbox', label: 'Inbox', icon: <Inbox className={iconClass} /> },
          { href: '/write/hobbies', label: 'Hobbies', icon: <Music2 className={iconClass} /> },
          { href: '/write/quotes', label: 'Quotes', icon: <Quote className={iconClass} /> },
        ]
      : []),
    ...(email
      ? [
          {
            href: '/saved',
            label: 'Favorites',
            icon: <Bookmark className={iconClass} />,
            badge: saved.length,
          },
          // The author's conversations live in the writing room's inbox.
          ...(author
            ? []
            : [
                {
                  href: '/messages',
                  label: 'Messages',
                  icon: <Mail className={iconClass} />,
                  badge: unreadMessages,
                  alert: unreadMessages > 0,
                },
              ]),
          { href: '/account', label: 'Account', icon: <UserRound className={iconClass} /> },
        ]
      : []),
  ];

  const rowClass =
    'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[14px] transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer';

  return (
    <div ref={ref} className="relative z-50">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setOpen((v) => !v);
        }}
        className="relative flex size-7 items-center justify-center rounded-full border text-[12px] font-medium cursor-pointer before:absolute before:-inset-2 before:content-['']"
        style={{
          fontFamily: 'var(--font-ui)',
          borderColor: author ? 'var(--accent-rose)' : 'var(--border-strong)',
          backgroundColor: 'var(--surface-elevated)',
          color: 'var(--ink)',
        }}
        aria-expanded={open}
        aria-controls="account-panel"
        aria-label={`${author ? 'Author menu' : 'Account menu'}${unreadMessages > 0 ? ', new reply' : ''}`}
      >
        {initial}
        {unreadMessages > 0 ? (
          <span
            className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2"
            style={{ backgroundColor: 'var(--accent-rose)', borderColor: 'var(--bg)' }}
            aria-hidden="true"
          />
        ) : null}
      </button>

      {open ? (
        <div
          id="account-panel"
          className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border p-1.5 shadow-xl"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
            fontFamily: 'var(--font-ui)',
          }}
        >
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => {
                    setOpen(false);
                  }}
                  className={rowClass}
                  style={{ color: 'var(--ink)' }}
                >
                  <span style={{ color: 'var(--muted)' }} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={item.alert ? 'min-w-5 rounded-full px-1.5 text-center text-[11px] leading-5 tabular-nums' : 'tabular-nums text-[12px]'}
                      style={
                        item.alert
                          ? { backgroundColor: 'color-mix(in srgb, var(--accent-rose) 22%, transparent)', color: 'var(--ink)' }
                          : { color: 'var(--muted)' }
                      }
                    >
                      {item.badge}
                      {item.alert ? <span className="sr-only"> new</span> : null}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
          <div className="my-1 border-t" style={{ borderColor: 'var(--border)' }} />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
            className={rowClass}
            style={{ color: 'var(--ink-soft)' }}
          >
            <LogOut className={iconClass} style={{ color: 'var(--muted)' }} aria-hidden="true" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}
