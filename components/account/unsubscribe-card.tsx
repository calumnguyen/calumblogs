'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

/** One button, so mail scanners opening the link can't unsubscribe anyone. */
export function UnsubscribeCard({ token, email }: { token: string; email: string | null }): React.JSX.Element {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const leave = async (): Promise<void> => {
    setState('sending');
    try {
      const res = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  };

  const title = !email ? 'That link didn’t work.' : state === 'done' ? 'Done. No more letters.' : 'Stop the letters?';
  const text = !email
    ? 'It may be old or cut off. Open the newest letter and use the link at the bottom.'
    : state === 'done'
      ? 'Thanks for reading along. The writing stays here whenever you want it.'
      : `No more emails will go to ${email}.`;

  return (
    <>
      <p className="text-[12px] font-medium uppercase tracking-[0.14em]" style={{ ...ui, color: 'var(--accent-rose)' }}>
        Letters
      </p>
      <h1
        className="mt-3 text-4xl italic leading-tight tracking-tight sm:text-5xl"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
      >
        {title}
      </h1>
      <p role="status" className="mt-4 text-lg leading-relaxed" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
        {text}
      </p>
      {state === 'error' ? (
        <p role="alert" className="mt-3 text-[14px]" style={{ ...ui, color: 'var(--accent-rose)' }}>
          Couldn’t do that right now. Try again.
        </p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        {email && state !== 'done' ? (
          <button
            type="button"
            disabled={state === 'sending'}
            onClick={() => {
              void leave();
            }}
            className="min-h-11 rounded-full px-5 text-[14px] font-medium disabled:opacity-50 cursor-pointer"
            style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            {state === 'sending' ? 'One sec…' : 'Unsubscribe'}
          </button>
        ) : null}
        <Link
          href={state === 'done' || !email ? '/subscribe' : '/blogs'}
          className="inline-flex min-h-11 items-center px-2 text-[14px] underline underline-offset-4 hover:text-[var(--ink)]"
          style={{ ...ui, color: 'var(--muted)' }}
        >
          {state === 'done' || !email ? 'Subscribe again' : 'Keep them coming'}
        </Link>
      </div>
    </>
  );
}
