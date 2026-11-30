'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { KeyRound, LogOut } from 'lucide-react';
import { useAccount } from './account-provider';

export function AccountButton(): React.JSX.Element | null {
  const { email, saved, openSignIn, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  if (email === undefined) {
    return <span className="inline-block size-7" aria-hidden="true" />;
  }

  if (!email) {
    return (
      <button
        type="button"
        onClick={() => {
          openSignIn();
        }}
        className="inline-flex items-center gap-1.5 py-1 text-sm font-medium whitespace-nowrap transition-colors hover:text-[var(--ink)] cursor-pointer"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
        title="Sign in with a magic key"
      >
        <KeyRound className="size-3.5" />
        <span className="hidden sm:inline">Sign in</span>
      </button>
    );
  }

  const initial = email.charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
        }}
        className="flex size-7 items-center justify-center rounded-full border text-[12px] font-medium cursor-pointer"
        style={{
          fontFamily: 'var(--font-ui)',
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--surface-elevated)',
          color: 'var(--ink)',
        }}
        aria-expanded={open}
        aria-label="Your account"
      >
        {initial}
      </button>

      {open ? (
        <div
          className="absolute right-0 top-full mt-2 w-64 rounded-md border p-3 shadow-xl"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
            fontFamily: 'var(--font-ui)',
          }}
        >
          <p className="truncate text-[12px]" style={{ color: 'var(--muted)' }}>
            {email}
          </p>

          <p
            className="mt-3 mb-1.5 text-[12px] font-medium"
            style={{ color: 'var(--accent)' }}
          >
            Saved · {saved.length}
          </p>
          {saved.length === 0 ? (
            <p className="text-[13px] italic" style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}>
              Nothing yet — tap the bookmark on any piece.
            </p>
          ) : (
            <ul className="max-h-56 overflow-y-auto -mx-1">
              {saved.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/blogs/${p.slug}`}
                    onClick={() => {
                      setOpen(false);
                    }}
                    className="block truncate rounded px-1 py-1 text-[14px] hover:bg-[var(--surface-elevated)]"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center justify-between border-t pt-3 text-[13px]" style={{ borderColor: 'var(--border)' }}>
            <Link
              href="/contact"
              onClick={() => {
                setOpen(false);
              }}
              className="hover:text-[var(--ink)]"
              style={{ color: 'var(--ink-soft)' }}
            >
              Message Calum
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                void signOut();
              }}
              className="inline-flex items-center gap-1 hover:text-[var(--ink)] cursor-pointer"
              style={{ color: 'var(--muted)' }}
            >
              <LogOut className="size-3.5" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
