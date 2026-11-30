'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Inbox, KeyRound, LogOut, PenLine } from 'lucide-react';
import { useAccount } from './account-provider';

export function AccountButton(): React.JSX.Element | null {
  const { email, author, saved, openSignIn, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('mousedown', onDown);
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
        title="Sign in with a magic key"
      >
        <KeyRound className="size-3.5" />
        <span className="hidden sm:inline">Sign in</span>
      </button>
    );
  }

  const initial = author ? 'C' : (email ?? '?').charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
        }}
        className="relative flex size-7 items-center justify-center rounded-full border text-[12px] font-medium cursor-pointer before:absolute before:-inset-2 before:content-['']"
        style={{
          fontFamily: 'var(--font-ui)',
          borderColor: author ? 'var(--accent-rose)' : 'var(--border-strong)',
          backgroundColor: 'var(--surface-elevated)',
          color: author ? 'var(--accent-rose)' : 'var(--ink)',
        }}
        aria-expanded={open}
        aria-label={author ? 'Author account' : 'Your account'}
      >
        {initial}
      </button>

      {open ? (
        <div
          className="absolute right-0 top-full mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-md border p-3 shadow-xl"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
            fontFamily: 'var(--font-ui)',
          }}
        >
          {author ? (
            <div
              className={email ? 'mb-3 border-b pb-3' : undefined}
              style={{ borderColor: 'var(--border)' }}
            >
              <p
                className="text-[12px] font-medium"
                style={{ color: 'var(--accent-rose)' }}
              >
                Signed in as the author
              </p>
              <Link
                href="/write"
                onClick={() => {
                  setOpen(false);
                }}
                className="mt-2 flex items-center gap-2 rounded px-1 py-1 -mx-1 text-[14px] hover:bg-[var(--surface-elevated)]"
                style={{
                  fontFamily: 'var(--font-display)',
                  color: 'var(--ink)',
                }}
              >
                <PenLine
                  className="size-3.5"
                  style={{ color: 'var(--muted)' }}
                />
                Writing room
              </Link>
              <Link
                href="/write?tab=inbox"
                onClick={() => {
                  setOpen(false);
                }}
                className="flex items-center gap-2 rounded px-1 py-1 -mx-1 text-[14px] hover:bg-[var(--surface-elevated)]"
                style={{
                  fontFamily: 'var(--font-display)',
                  color: 'var(--ink)',
                }}
              >
                <Inbox className="size-3.5" style={{ color: 'var(--muted)' }} />
                Inbox
              </Link>
            </div>
          ) : null}

          {email ? (
            <>
              <p
                className="truncate text-[12px]"
                style={{ color: 'var(--muted)' }}
              >
                {email}
              </p>

              <p
                className="mt-3 mb-1.5 text-[12px] font-medium"
                style={{ color: 'var(--accent)' }}
              >
                Saved · {saved.length}
              </p>
              {saved.length === 0 ? (
                <p
                  className="text-[13px] italic"
                  style={{
                    fontFamily: 'var(--font-body)',
                    color: 'var(--muted)',
                  }}
                >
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
                        style={{
                          fontFamily: 'var(--font-display)',
                          color: 'var(--ink)',
                        }}
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : null}

          <div
            className="mt-3 flex items-center justify-between border-t pt-3 text-[13px]"
            style={{ borderColor: 'var(--border)' }}
          >
            {email && !author ? (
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
            ) : (
              <span />
            )}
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
