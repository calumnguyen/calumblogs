'use client';

import React, { useId, useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'pending'; preview?: string }
  | { kind: 'subscribed' }
  | { kind: 'error'; message: string };

/**
 * "Get a letter when there's something new." Signed-in readers are added in
 * one tap; everyone else gets a confirm link first.
 */
export function SubscribeForm({ className = '' }: { className?: string }): React.JSX.Element {
  const { email: signedIn } = useAccount();
  const [typed, setTyped] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const id = useId();
  const email = typed ?? signedIn ?? '';

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { error?: string; status?: string; preview?: { link: string } };
      if (!res.ok) {
        setState({ kind: 'error', message: data.error ?? 'Couldn’t do that. Try again.' });
      } else if (data.status === 'subscribed') {
        setState({ kind: 'subscribed' });
      } else {
        setState({ kind: 'pending', preview: data.preview?.link });
      }
    } catch {
      setState({ kind: 'error', message: 'Network hiccup. Try again.' });
    }
  };

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`rounded-2xl border px-5 py-5 sm:px-6 ${className}`}
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
    >
      <div className="flex items-start gap-3">
        <Mail className="mt-1 size-4 shrink-0" style={{ color: 'var(--accent-rose)' }} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-lg italic leading-snug" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            Get a letter when there’s something new
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed" style={{ ...ui, color: 'var(--muted)' }}>
            A short note when a new piece goes up. No spam, unsubscribe in one click.
          </p>

          {state.kind === 'subscribed' ? (
            <p role="status" className="mt-4 inline-flex items-center gap-2 text-[14px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
              <Check className="size-4" style={{ color: 'var(--accent-rose)' }} aria-hidden="true" />
              You’re on the list. Talk soon.
            </p>
          ) : state.kind === 'pending' ? (
            <div role="status" className="mt-4 text-[14px] leading-relaxed" style={{ ...ui, color: 'var(--ink-soft)' }}>
              <p>Check your inbox for a confirm link. One tap and you’re in.</p>
              {state.preview ? (
                <p className="mt-2 text-[12.5px]" style={{ color: 'var(--muted)' }}>
                  Demo mode, no email service yet:{' '}
                  <a href={state.preview} className="underline underline-offset-4 hover:text-[var(--ink)]">
                    confirm here
                  </a>
                </p>
              ) : null}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                void submit(e);
              }}
              className="mt-4 flex flex-col gap-2 sm:flex-row"
            >
              <label htmlFor={`${id}-email`} className="sr-only">
                Your email
              </label>
              <div
                className="field-box flex min-h-11 flex-1 items-center rounded-full border px-4"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
              >
                <input
                  id={`${id}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setTyped(e.target.value);
                    if (state.kind === 'error') setState({ kind: 'idle' });
                  }}
                  className="field-bare w-full bg-transparent text-[15px] outline-none"
                  style={{ ...ui, color: 'var(--ink)' }}
                  aria-invalid={state.kind === 'error'}
                  aria-describedby={state.kind === 'error' ? `${id}-error` : undefined}
                />
              </div>
              <button
                type="submit"
                disabled={state.kind === 'sending'}
                className="min-h-11 shrink-0 rounded-full px-5 text-[14px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
              >
                {state.kind === 'sending' ? 'One sec…' : 'Subscribe'}
              </button>
            </form>
          )}
          {state.kind === 'error' ? (
            <p id={`${id}-error`} role="alert" className="mt-2 text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }}>
              {state.message}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
