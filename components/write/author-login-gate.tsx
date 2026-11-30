'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ArrowRight } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';

export function AuthorLoginGate(): React.JSX.Element {
  const router = useRouter();
  const { refresh } = useAccount();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!password.trim() || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? 'Wrong passcode.');
        setSubmitting(false);
        return;
      }

      await refresh();
      router.refresh();
    } catch {
      setError('Could not verify passcode. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 sm:px-8 py-20">
      <div
        className="w-full rounded-sm border p-7 sm:p-9 space-y-6"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="space-y-3">
          <div
            className="inline-flex size-10 items-center justify-center rounded-full border"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg)',
              color: 'var(--accent-rose)',
            }}
          >
            <Lock className="size-4" />
          </div>

          <h1
            className="text-3xl font-normal tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            Author only
          </h1>

          <p
            className="text-sm sm:text-base leading-relaxed"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
          >
            Enter the passcode to open the writing room.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              placeholder="Passcode"
              autoFocus
              required
              className="w-full rounded-xl border px-4 py-2.5 text-base sm:text-sm outline-none transition-colors focus:border-[var(--border-strong)]"
              style={{
                fontFamily: 'var(--font-ui)',
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
              aria-label="Author passcode"
            />
            {error ? (
              <p
                className="text-xs"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
                role="alert"
              >
                {error}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{
              fontFamily: 'var(--font-ui)',
              backgroundColor: 'var(--ink)',
              color: 'var(--bg)',
            }}
          >
            <span>{submitting ? 'Unlocking…' : 'Enter writing room'}</span>
            <ArrowRight className="size-3.5" />
          </button>
        </form>
      </div>
    </main>
  );
}
