'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, X } from 'lucide-react';
import { langOf } from '@/lib/lang';
import { useAccount } from './account-provider';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

const fieldClass =
  'w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm outline-none transition-colors focus:border-[var(--border-strong)]';
const fieldStyle: React.CSSProperties = {
  ...ui,
  backgroundColor: 'var(--bg)',
  borderColor: 'var(--border)',
  color: 'var(--ink)',
};

const primaryBtn =
  'inline-flex h-10 items-center justify-center rounded-full px-4 text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer';
const quietBtn =
  'inline-flex h-10 items-center justify-center rounded-full border px-4 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer';

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <h2
      id={id}
      className="mb-3 text-[13px] font-medium"
      style={{ ...ui, color: 'var(--accent-rose)' }}
    >
      {children}
    </h2>
  );
}

/** Change email: prove the new address with a one-time key, then move over. */
function ChangeEmail({ current, onDone }: { current: string; onDone: () => void }): React.JSX.Element {
  const { adoptEmailChange } = useAccount();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [next, setNext] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState('');
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const address = next.trim().toLowerCase();
    if (address === current.toLowerCase()) {
      setError('That’s already your email.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/magic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: address, next: '/account' }),
      });
      const data = (await res.json()) as {
        error?: string;
        challenge?: string;
        preview?: { code: string };
      };
      if (!res.ok || !data.challenge) {
        setError(data.error ?? 'Couldn’t send a key. Try again.');
        return;
      }
      setChallenge(data.challenge);
      setDemoCode(data.preview?.code ?? null);
      setStep('code');
    } catch {
      setError('Network hiccup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (value: string): Promise<void> => {
    if (value.length !== 6 || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challenge, code: value }),
      });
      const data = (await res.json()) as { error?: string; email?: string };
      if (!res.ok || !data.email) {
        setError(data.error ?? 'That key didn’t work.');
        setCode('');
        return;
      }
      adoptEmailChange(data.email);
      onDone();
    } catch {
      setError('Network hiccup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-3">
      {step === 'email' ? (
        <form
          onSubmit={(e) => {
            void send(e);
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="new-email" className="sr-only">
            New email
          </label>
          <input
            id="new-email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            value={next}
            onChange={(e) => {
              setNext(e.target.value);
            }}
            placeholder="New email"
            className={fieldClass}
            style={fieldStyle}
          />
          <button
            type="submit"
            disabled={busy}
            className={`${primaryBtn} shrink-0`}
            style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            {busy ? 'Sending…' : 'Send key'}
          </button>
        </form>
      ) : (
        <div className="space-y-2">
          <label htmlFor="email-code" className="block text-[13px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
            Enter the 6-digit key sent to {next.trim()}
          </label>
          <input
            id="email-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(v);
              if (v.length === 6) void verify(v);
            }}
            className={`${fieldClass} max-w-[12rem] text-center tracking-[0.4em] tabular-nums`}
            style={fieldStyle}
          />
          {demoCode ? (
            <p className="text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
              Demo key:{' '}
              <button
                type="button"
                className="underline underline-offset-2 tabular-nums cursor-pointer"
                style={{ color: 'var(--ink)' }}
                onClick={() => {
                  setCode(demoCode);
                  void verify(demoCode);
                }}
              >
                {demoCode}
              </button>
            </p>
          ) : null}
        </div>
      )}
      {error ? (
        <p className="text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }} role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={onDone}
        className="text-[13px] underline underline-offset-4 cursor-pointer"
        style={{ ...ui, color: 'var(--muted)' }}
      >
        Cancel
      </button>
    </div>
  );
}

export function AccountPortal(): React.JSX.Element {
  const { email, author, saved, profile, updateProfile, toggleSave, deleteAccount, openSignIn, signOut } =
    useAccount();
  const [name, setName] = useState('');
  const [nameSaved, setNameSaved] = useState(false);
  const [changingEmail, setChangingEmail] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Start the name field from what's stored, once it loads.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(profile.name);
  }, [profile.name]);

  useEffect(() => {
    if (!nameSaved) return;
    const t = window.setTimeout(() => {
      setNameSaved(false);
    }, 2000);
    return () => {
      window.clearTimeout(t);
    };
  }, [nameSaved]);

  const heading = (text: string): React.JSX.Element => (
    <h1
      className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
    >
      {text}
    </h1>
  );

  if (email === undefined) {
    return <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-14" />;
  }

  if (!email) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
        {heading('Account')}
        {author ? (
          <div className="mt-6 space-y-4">
            <p className="text-base" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              You’re signed in as the author.
            </p>
            <Link
              href="/write"
              className={primaryBtn}
              style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              Writing room
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-base" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              Sign in to see your saved pieces.
            </p>
            <button
              type="button"
              onClick={() => {
                openSignIn();
              }}
              className={primaryBtn}
              style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              Sign in
            </button>
          </div>
        )}
      </main>
    );
  }

  const greeting = profile.name.trim() ? `Hi, ${profile.name.trim().split(' ')[0] ?? ''}.` : 'Account';

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
      {heading(greeting)}
      <p className="mt-2 truncate text-[14px]" style={{ ...ui, color: 'var(--muted)' }}>
        {email}
      </p>

      {/* Saved */}
      <section id="saved" className="mt-10 scroll-mt-24" aria-labelledby="saved-heading">
        <SectionTitle id="saved-heading">Saved · {saved.length}</SectionTitle>
        {saved.length === 0 ? (
          <div
            className="flex items-center gap-3 rounded-xl border border-dashed px-4 py-5"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <Bookmark className="size-4 shrink-0" style={{ color: 'var(--muted)' }} aria-hidden="true" />
            <p className="flex-1 text-[14px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
              Tap the bookmark on any piece to keep it here.
            </p>
            <Link href="/blogs" className="text-[13px] underline underline-offset-4" style={{ ...ui, color: 'var(--ink)' }}>
              Browse
            </Link>
          </div>
        ) : (
          <ul className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
            {saved.map((p) => (
              <li key={p.slug} className="flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
                <Link
                  href={`/blogs/${p.slug}`}
                  className="min-w-0 flex-1 py-3.5 text-[17px] leading-snug transition-colors hover:text-[var(--accent-rose)]"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  lang={langOf(p.title)}
                >
                  {p.title}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleSave({ slug: p.slug, title: p.title });
                  }}
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
                  style={{ color: 'var(--muted)' }}
                  aria-label={`Remove “${p.title}” from saved`}
                  title="Remove"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Details */}
      <section className="mt-10" aria-labelledby="details-heading">
        <SectionTitle id="details-heading">Details</SectionTitle>
        <div className="space-y-5 rounded-xl border p-4 sm:p-5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile({ name: name.trim() });
              setNameSaved(true);
            }}
          >
            <label htmlFor="profile-name" className="mb-1.5 block text-[13px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
              Name
            </label>
            <div className="flex gap-2">
              <input
                id="profile-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                autoComplete="name"
                maxLength={80}
                placeholder="Optional"
                className={fieldClass}
                style={fieldStyle}
              />
              <button
                type="submit"
                disabled={name.trim() === profile.name.trim()}
                className={`${quietBtn} shrink-0 disabled:opacity-40 disabled:cursor-default`}
                style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              >
                {nameSaved ? (
                  <>
                    <Check className="mr-1 size-3.5" aria-hidden="true" /> Saved
                  </>
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </form>

          <div>
            <p className="mb-1.5 text-[13px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
              Email
            </p>
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate text-[15px]" style={{ ...ui, color: 'var(--ink)' }}>
                {email}
              </span>
              {changingEmail ? null : (
                <button
                  type="button"
                  onClick={() => {
                    setChangingEmail(true);
                  }}
                  className={`${quietBtn} shrink-0`}
                  style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                >
                  Change
                </button>
              )}
            </div>
            {changingEmail ? (
              <ChangeEmail
                current={email}
                onDone={() => {
                  setChangingEmail(false);
                }}
              />
            ) : null}
          </div>
        </div>
      </section>

      {/* Leave */}
      <section className="mt-10 flex flex-wrap items-center gap-3" aria-label="Sign out or delete">
        {confirmDelete ? (
          <div className="w-full space-y-3 rounded-xl border p-4" style={{ borderColor: 'var(--accent-rose)' }} role="alertdialog" aria-labelledby="delete-q">
            <p id="delete-q" className="text-[15px]" style={{ ...ui, color: 'var(--ink)' }}>
              Delete your account? Saved pieces and details are erased.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  void deleteAccount();
                }}
                className={quietBtn}
                style={{ ...ui, borderColor: 'var(--accent-rose)', color: 'var(--ink)' }}
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                }}
                className={quietBtn}
                style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
              >
                Keep
              </button>
            </div>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                void signOut();
              }}
              className={quietBtn}
              style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(true);
              }}
              className="h-10 px-2 text-[13px] underline underline-offset-4 cursor-pointer"
              style={{ ...ui, color: 'var(--accent-rose)' }}
            >
              Delete account
            </button>
          </>
        )}
      </section>
    </main>
  );
}
