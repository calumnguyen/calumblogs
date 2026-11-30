'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, KeyRound, Lock, X } from 'lucide-react';

interface SignInDialogProps {
  open: boolean;
  reason?: string;
  initialMode: 'visitor' | 'author';
  onClose: () => void;
  onSignedIn: (email: string) => void;
  onAuthorSignedIn: () => void;
  refresh: () => Promise<string | null>;
}

type Step = 'email' | 'key' | 'author';

interface Preview {
  code: string;
  link: string;
}

const LAST_EMAIL_KEY = 'calum-last-email';

/** A one-tap shortcut to the visitor's webmail, when we can tell which. */
function mailAppFor(address: string): { label: string; href: string } | null {
  const domain = address.split('@')[1]?.toLowerCase() ?? '';
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return {
      label: 'Open Gmail',
      href: 'https://mail.google.com/mail/u/0/#search/subject%3Amemento-mori+newer_than%3A1h',
    };
  }
  if (/^(outlook|hotmail|live|msn)\./.test(domain)) {
    return { label: 'Open Outlook', href: 'https://outlook.live.com/mail/0/' };
  }
  if (domain.startsWith('yahoo.')) {
    return { label: 'Open Yahoo Mail', href: 'https://mail.yahoo.com/' };
  }
  if (domain === 'icloud.com' || domain === 'me.com' || domain === 'mac.com') {
    return { label: 'Open iCloud Mail', href: 'https://www.icloud.com/mail' };
  }
  if (domain === 'proton.me' || domain === 'protonmail.com') {
    return { label: 'Open Proton Mail', href: 'https://mail.proton.me/' };
  }
  return null;
}

const fieldStyle: React.CSSProperties = {
  fontFamily: 'var(--font-ui)',
  backgroundColor: 'var(--bg)',
  borderColor: 'var(--border-strong)',
  color: 'var(--ink)',
};

export function SignInDialog({
  open,
  reason,
  initialMode,
  onClose,
  onSignedIn,
  onAuthorSignedIn,
  refresh,
}: SignInDialogProps): React.JSX.Element | null {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [passcode, setPasscode] = useState('');

  // Reset each time it opens; prefill the email used last time.
  useEffect(() => {
    if (!open) return;
    setStep(initialMode === 'author' ? 'author' : 'email');
    setCode('');
    setPasscode('');
    setError('');
    setPreview(null);
    setBusy(false);
    try {
      const last = window.localStorage.getItem(LAST_EMAIL_KEY);
      if (last) setEmail(last);
    } catch {
      // ignore
    }
  }, [open, initialMode]);

  // Resend countdown.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => {
      window.clearTimeout(t);
    };
  }, [cooldown]);

  // Esc to close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  // While waiting for the key, notice if they clicked the emailed link elsewhere.
  useEffect(() => {
    if (!open || step !== 'key') return;
    const id = window.setInterval(() => {
      void refresh().then((current) => {
        if (current) onSignedIn(current);
      });
    }, 3000);
    return () => {
      window.clearInterval(id);
    };
  }, [open, step, refresh, onSignedIn]);

  if (!open) return null;

  const requestKey = async (e?: React.FormEvent): Promise<void> => {
    e?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/magic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          next: window.location.pathname + window.location.search,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        challenge?: string;
        preview?: Preview;
        cooldown?: number;
        retryAfter?: number;
      };
      if (!res.ok || !data.challenge) {
        if (data.retryAfter) setCooldown(data.retryAfter);
        setError(data.error ?? 'Something went wrong. Try again.');
        return;
      }
      try {
        window.localStorage.setItem(LAST_EMAIL_KEY, email.trim());
      } catch {
        // ignore
      }
      setChallenge(data.challenge);
      setPreview(data.preview ?? null);
      setCooldown(data.cooldown ?? 30);
      setCode('');
      setStep('key');
    } catch {
      setError('Network hiccup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const submitPasscode = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (busy || !passcode.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? 'Wrong passcode.');
        setPasscode('');
        setBusy(false);
        return;
      }
      onAuthorSignedIn();
    } catch {
      setError('Network hiccup. Try again.');
      setBusy(false);
    }
  };

  const switchTo = (next: Step): void => {
    setStep(next);
    setError('');
    setBusy(false);
  };

  const heading: Record<Step, string> = {
    email: 'Come in with a magic key',
    key: 'Check your inbox',
    author: 'Author sign-in',
  };

  const submitKey = async (value: string): Promise<void> => {
    if (busy || value.length !== 6) return;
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
        setError(data.error ?? 'That key did not work.');
        setCode('');
        setBusy(false);
        return;
      }
      onSignedIn(data.email);
    } catch {
      setError('Network hiccup. Try again.');
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-title"
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 cursor-default"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-sm rounded-md border p-7 space-y-5"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 p-1.5 rounded-full transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer"
          style={{ color: 'var(--muted)' }}
          aria-label="Close sign in"
        >
          <X className="size-4" />
        </button>

        <div className="space-y-2">
          {step === 'author' ? (
            <Lock className="size-5" style={{ color: 'var(--accent-rose)' }} />
          ) : (
            <KeyRound className="size-5" style={{ color: 'var(--accent-rose)' }} />
          )}
          <h2
            id="signin-title"
            className="text-2xl font-normal tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            {heading[step]}
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
          >
            {step === 'email'
              ? (reason ??
                'No password. Leave your email and we’ll send a one-time key to save posts and write to Calum directly.')
              : step === 'key'
                ? `We sent a 6-digit key to ${email}. Type it here, or just tap the link in the email.`
                : 'For Calum only. Enter your passcode to open the writing room.'}
          </p>
        </div>

        {step === 'author' ? (
          <form
            onSubmit={(e) => {
              void submitPasscode(e);
            }}
            className="space-y-3"
          >
            <input
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
              }}
              placeholder="Passcode"
              autoComplete="current-password"
              autoFocus
              required
              className="w-full rounded-full border px-4 py-2.5 text-base sm:text-sm outline-none"
              style={fieldStyle}
              aria-label="Author passcode"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                fontFamily: 'var(--font-ui)',
                backgroundColor: 'var(--ink)',
                color: 'var(--bg)',
              }}
            >
              <span>{busy ? 'Unlocking…' : 'Enter writing room'}</span>
              <ArrowRight className="size-3.5" />
            </button>
            <button
              type="button"
              className="w-full text-center text-[13px] hover:text-[var(--ink)] cursor-pointer"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              onClick={() => {
                switchTo('email');
              }}
            >
              ← Not Calum? Sign in as a visitor
            </button>
          </form>
        ) : step === 'email' ? (
          <form
            onSubmit={(e) => {
              void requestKey(e);
            }}
            className="space-y-3"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
              required
              className="w-full rounded-full border px-4 py-2.5 text-base sm:text-sm outline-none"
              style={fieldStyle}
              aria-label="Email address"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                fontFamily: 'var(--font-ui)',
                backgroundColor: 'var(--ink)',
                color: 'var(--bg)',
              }}
            >
              <span>{busy ? 'Sending…' : 'Send my key'}</span>
              <ArrowRight className="size-3.5" />
            </button>
            <p
              className="border-t pt-3 text-center text-[13px]"
              style={{
                fontFamily: 'var(--font-ui)',
                borderColor: 'var(--border)',
                color: 'var(--muted)',
              }}
            >
              Are you Calum?{' '}
              <button
                type="button"
                className="underline underline-offset-2 hover:text-[var(--ink)] cursor-pointer"
                style={{ color: 'var(--ink-soft)' }}
                onClick={() => {
                  switchTo('author');
                }}
              >
                Author sign-in
              </button>
            </p>
          </form>
        ) : (
          <div className="space-y-3">
            <input
              value={code}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, '').slice(0, 6);
                setCode(next);
                if (next.length === 6) void submitKey(next);
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              placeholder="••••••"
              className="w-full rounded-md border px-4 py-3 text-center text-2xl tracking-[0.5em] tabular-nums outline-none"
              style={fieldStyle}
              aria-label="6-digit magic key"
            />

            {(() => {
              const app = preview ? null : mailAppFor(email);
              return app ? (
                <a
                  href={app.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                  style={{
                    fontFamily: 'var(--font-ui)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink)',
                  }}
                >
                  {app.label}
                  <ArrowUpRight className="size-3.5" />
                </a>
              ) : null;
            })()}

            {preview ? (
              <div
                className="rounded-md border border-dashed p-3 text-[12px] leading-relaxed"
                style={{
                  fontFamily: 'var(--font-ui)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--muted)',
                }}
              >
                <p>
                  <strong style={{ color: 'var(--accent-amber)' }}>Demo mode</strong>{' '}
                  — email delivery isn’t connected yet, so here’s what the email
                  would contain:
                </p>
                <p className="mt-1.5">
                  Key{' '}
                  <button
                    type="button"
                    className="underline underline-offset-2 tabular-nums cursor-pointer"
                    style={{ color: 'var(--ink)' }}
                    onClick={() => {
                      setCode(preview.code);
                      void submitKey(preview.code);
                    }}
                  >
                    {preview.code}
                  </button>{' '}
                  · or{' '}
                  <a
                    href={preview.link}
                    className="underline underline-offset-2"
                    style={{ color: 'var(--ink)' }}
                  >
                    open the magic link
                  </a>
                </p>
              </div>
            ) : null}

            <div
              className="flex items-center justify-between text-[13px]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              <button
                type="button"
                className="hover:text-[var(--ink)] cursor-pointer"
                onClick={() => {
                  switchTo('email');
                }}
              >
                ← Different email
              </button>
              <button
                type="button"
                className="tabular-nums enabled:hover:text-[var(--ink)] enabled:cursor-pointer disabled:opacity-60"
                disabled={busy || cooldown > 0}
                onClick={() => {
                  void requestKey();
                }}
              >
                {cooldown > 0 ? `Resend in ${String(cooldown)}s` : 'Resend key'}
              </button>
            </div>
          </div>
        )}

        {error ? (
          <p
            className="text-[13px]"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
