'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TriangleAlert } from 'lucide-react';
import { useAccount } from './account-provider';

export const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

export const fieldClass =
  'w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm outline-none transition-colors focus:border-[var(--border-strong)]';
export const fieldStyle: React.CSSProperties = {
  ...ui,
  backgroundColor: 'var(--bg)',
  borderColor: 'var(--border)',
  color: 'var(--ink)',
};

export const primaryBtn =
  'inline-flex h-10 items-center justify-center rounded-full px-4 text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer';
export const quietBtn =
  'inline-flex h-10 items-center justify-center rounded-full border px-4 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer';

export function SectionTitle({ id, children }: { id: string; children: React.ReactNode }): React.JSX.Element {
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

/** Shown on account pages when nobody is signed in. */
export function SignedOutNotice({ title, text }: { title: string; text: string }): React.JSX.Element {
  const { openSignIn } = useAccount();
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
      <h1
        className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
      >
        {title}
      </h1>
      <p className="mt-4 text-base" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
        {text}
      </p>
      <button
        type="button"
        onClick={() => {
          openSignIn();
        }}
        className={`${primaryBtn} mt-5`}
        style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
      >
        Sign in
      </button>
    </main>
  );
}

const DELETE_PHRASE = 'delete my account';

/** Two steps: what will be lost, then type the phrase to confirm. */
function DeleteAccount(): React.JSX.Element {
  const { deleteAccount } = useAccount();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const matches = typed.trim().toLowerCase() === DELETE_PHRASE;

  const cancel = (): void => {
    setStep(0);
    setTyped('');
    setError('');
  };

  if (step === 0) {
    return (
      <button
        type="button"
        onClick={() => {
          setStep(1);
        }}
        className="h-10 px-2 text-[13px] underline underline-offset-4 cursor-pointer"
        style={{ ...ui, color: 'var(--accent-rose)' }}
      >
        Delete account
      </button>
    );
  }

  return (
    <div
      className="w-full space-y-4 rounded-xl border p-4 sm:p-5"
      style={{ borderColor: 'var(--accent-rose)' }}
      role="alertdialog"
      aria-labelledby="delete-title"
      aria-describedby="delete-desc"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert className="mt-0.5 size-5 shrink-0" style={{ color: 'var(--accent-rose)' }} aria-hidden="true" />
        <div>
          <p id="delete-title" className="text-[16px] font-medium" style={{ ...ui, color: 'var(--ink)' }}>
            {step === 1 ? 'Delete your account?' : 'Last step'}
          </p>
          <div id="delete-desc" className="mt-1 text-[14px] leading-relaxed" style={{ ...ui, color: 'var(--ink-soft)' }}>
            {step === 1 ? (
              <>
                <p>This erases, for good:</p>
                <ul className="mt-1 list-disc pl-5">
                  <li>your conversations with Calum</li>
                  <li>your saved pieces</li>
                  <li>your name and details</li>
                </ul>
              </>
            ) : (
              <p>
                Type <strong style={{ color: 'var(--ink)' }}>{DELETE_PHRASE}</strong> to confirm.
              </p>
            )}
          </div>
        </div>
      </div>

      {step === 2 ? (
        <div>
          <label htmlFor="delete-confirm" className="sr-only">
            Type {DELETE_PHRASE}
          </label>
          <input
            id="delete-confirm"
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              setError('');
            }}
            placeholder={DELETE_PHRASE}
            className={fieldClass}
            style={{ ...fieldStyle, borderColor: matches ? 'var(--accent-rose)' : 'var(--border)' }}
          />
        </div>
      ) : null}

      {error ? (
        <p className="text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }} role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {step === 1 ? (
          <button
            type="button"
            autoFocus
            onClick={() => {
              setStep(2);
            }}
            className={quietBtn}
            style={{ ...ui, borderColor: 'var(--accent-rose)', color: 'var(--ink)' }}
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={!matches || busy}
            onClick={() => {
              setBusy(true);
              void deleteAccount(typed).then((err) => {
                setBusy(false);
                if (err) setError(err);
              });
            }}
            className={`${quietBtn} disabled:opacity-40 disabled:cursor-not-allowed`}
            style={{ ...ui, borderColor: 'var(--accent-rose)', color: 'var(--ink)' }}
          >
            {busy ? 'Deleting…' : 'Delete my account'}
          </button>
        )}
        <button
          type="button"
          onClick={cancel}
          className={quietBtn}
          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
        >
          Keep my account
        </button>
      </div>
    </div>
  );
}

export function AccountPortal(): React.JSX.Element {
  const { email, author, profile, updateProfile, signOut } = useAccount();
  const router = useRouter();
  const [name, setName] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [changingEmail, setChangingEmail] = useState(false);

  // Old links pointed to /account#saved; saved pieces have their own page now.
  useEffect(() => {
    if (window.location.hash === '#saved') router.replace('/saved');
  }, [router]);



  if (email === undefined) {
    return <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-14" />;
  }
  if (!email) {
    return <SignedOutNotice title="Account" text="Sign in to see your account." />;
  }

  const first = profile.name.trim().split(' ')[0] ?? '';

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
      <h1
        className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
      >
        {first ? `Hi, ${first}.` : 'Account'}
      </h1>

      <section className="mt-8" aria-labelledby="details-heading">
        <SectionTitle id="details-heading">Details</SectionTitle>
        {/* Read-only until Edit/Change is tapped. */}
        <dl className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
          <div className="py-4" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <dt className="text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
                  Name
                </dt>
                {editingName ? null : (
                  <dd className="mt-0.5 truncate text-[16px]" style={{ ...ui, color: profile.name ? 'var(--ink)' : 'var(--muted)' }}>
                    {profile.name || 'Not set'}
                  </dd>
                )}
              </div>
              {editingName ? null : (
                <button
                  type="button"
                  onClick={() => {
                    setName(profile.name);
                    setEditingName(true);
                  }}
                  className={`${quietBtn} shrink-0`}
                  style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                  aria-label={profile.name ? 'Edit name' : 'Add name'}
                >
                  {profile.name ? 'Edit' : 'Add'}
                </button>
              )}
            </div>
            {editingName ? (
              <form
                className="mt-2 space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile({ name: name.trim() });
                  setEditingName(false);
                }}
              >
                <label htmlFor="profile-name" className="sr-only">
                  Name
                </label>
                <input
                  id="profile-name"
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  autoComplete="name"
                  maxLength={80}
                  placeholder="Your name"
                  className={fieldClass}
                  style={fieldStyle}
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className={primaryBtn}
                    style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                    }}
                    className={quietBtn}
                    style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
          </div>

          <div className="py-4" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <dt className="text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
                  Email
                </dt>
                <dd className="mt-0.5 truncate text-[16px]" style={{ ...ui, color: 'var(--ink)' }}>
                  {email}
                </dd>
              </div>
              {changingEmail || author ? null : (
                <button
                  type="button"
                  onClick={() => {
                    setChangingEmail(true);
                  }}
                  className={`${quietBtn} shrink-0`}
                  style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                  aria-label="Change email"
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
        </dl>
      </section>

      <section className="mt-10 flex flex-wrap items-center gap-3" aria-label="Sign out or delete">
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
        {author ? null : <DeleteAccount />}
      </section>
    </main>
  );
}
