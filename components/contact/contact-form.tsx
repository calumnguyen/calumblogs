'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, KeyRound } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import { PieceCard } from '@/components/account/piece-card';
import type { SharedPiece } from '@/lib/shared-piece';

type Topic = 'work' | 'writing' | 'hello';

const TOPICS: { id: Topic; label: string }[] = [
  { id: 'work', label: 'Work / opportunity' },
  { id: 'writing', label: 'About the writing' },
  { id: 'hello', label: 'Just saying hi' },
];

const DRAFT_KEY = 'calum-contact-draft';

interface Draft {
  topic: Topic;
  name: string;
  message: string;
  /** The piece being written back about (kept through the sign-in trip). */
  piece?: SharedPiece;
}

interface ContactFormProps {
  defaultTopic?: Topic;
  /** Opened from a piece's "Write back to Calum": attached as a card. */
  piece?: SharedPiece;
}

/**
 * Write to Calum without leaving the site. Sending needs a magic-key sign-in
 * so he can reply in Messages. The draft survives the round-trip.
 */
export function ContactForm({
  defaultTopic = 'hello',
  piece,
}: ContactFormProps): React.JSX.Element {
  const { email, openSignIn, profile } = useAccount();
  const [draft, setDraft] = useState<Draft>({
    topic: piece ? 'writing' : defaultTopic,
    name: '',
    message: '',
    piece,
  });
  const [status, setStatus] = useState<
    'idle' | 'sending' | 'sent' | 'sent-by-email' | 'error'
  >('idle');
  const [error, setError] = useState('');

  // Restore a draft (e.g. after returning from the magic link).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<Draft>;
        // Restoring from localStorage after hydration is intentional here.
        // A piece in the link wins over one left in an older draft.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDraft((d) => ({ ...d, ...saved, ...(piece ? { piece, topic: 'writing' as const } : {}) }));
      }
    } catch {
      // ignore
    }
  }, [piece]);

  // Fill in the name from the visitor's account, if they haven't typed one.
  useEffect(() => {
    if (!profile.name) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft((d) => (d.name ? d : { ...d, name: profile.name }));
  }, [profile.name]);

  const update = (patch: Partial<Draft>): void => {
    setDraft((d) => {
      const next = { ...d, ...patch };
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    if (status !== 'sending') setStatus('idle');
  };

  const send = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!email) {
      openSignIn(
        'Verify your email with a one-time key to send this message. Your draft will be here when you return.',
      );
      return;
    }
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, piece: draft.piece?.slug }),
      });
      const data = (await res.json()) as { error?: string; stored?: boolean };
      if (!res.ok) {
        setError(data.error ?? 'Could not send. Try again.');
        setStatus('error');
        return;
      }
      setStatus(data.stored === false ? 'sent-by-email' : 'sent');
      setDraft((d) => ({ ...d, message: '', piece: undefined }));
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
    } catch {
      setError('Network hiccup. Try again.');
      setStatus('error');
    }
  };

  if (status === 'sent' || status === 'sent-by-email') {
    return (
      <div className="space-y-3 py-2">
        <div role="status" className="space-y-2">
          <p className="flex items-center gap-2 text-xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            <Check className="size-5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            Message sent
          </p>
          <p className="text-sm" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
            {status === 'sent-by-email' ? 'Your message was sent to Calum by email.' : (
              <>
                Open{' '}
                <Link href="/messages" className="underline underline-offset-4" style={{ color: 'var(--ink)' }}>
                  My messages
                </Link>{' '}
                to see this conversation and any replies.
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setStatus('idle');
          }}
          className="text-[13px] underline underline-offset-4 cursor-pointer"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-soft)' }}
        >
          Write another
        </button>
      </div>
    );
  }

  const fieldStyle: React.CSSProperties = {
    fontFamily: 'var(--font-ui)',
    backgroundColor: 'var(--bg)',
    borderColor: 'var(--border-strong)',
    color: 'var(--ink)',
  };

  return (
    <form
      onSubmit={(e) => {
        void send(e);
      }}
      className="space-y-5"
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
        {TOPICS.map((t) => {
          const active = draft.topic === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                update({ topic: t.id });
              }}
              className="rounded-full border px-3.5 py-2 sm:py-1 text-xs font-medium transition-colors cursor-pointer"
              style={{
                fontFamily: 'var(--font-ui)',
                backgroundColor: active ? 'var(--ink)' : 'transparent',
                borderColor: active ? 'var(--ink)' : 'var(--border)',
                color: active ? 'var(--bg)' : 'var(--muted)',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <input
        value={draft.name}
        onChange={(e) => {
          update({ name: e.target.value });
        }}
        placeholder="Your name (optional)"
        autoComplete="name"
        className="w-full rounded-md border px-4 py-2.5 text-base sm:text-sm outline-none"
        style={fieldStyle}
        aria-label="Your name"
      />

      {draft.piece ? (
        <PieceCard
          piece={draft.piece}
          caption="Writing back about"
          onRemove={() => {
            update({ piece: undefined });
          }}
        />
      ) : null}

      <textarea
        value={draft.message}
        onChange={(e) => {
          update({ message: e.target.value });
        }}
        placeholder={
          draft.topic === 'work'
            ? 'Role, team, and what you have in mind…'
            : draft.topic === 'writing'
              ? 'Which piece stayed with you?'
              : 'Hi Calum,'
        }
        rows={6}
        required
        maxLength={5000}
        className="w-full resize-y rounded-md border px-4 py-3 text-base leading-relaxed outline-none"
        style={{ ...fieldStyle, fontFamily: 'var(--font-body)' }}
        aria-label="Message"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          className="inline-flex min-w-0 items-center gap-1.5 text-[12px]"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
        >
          <KeyRound className="size-3.5 shrink-0" aria-hidden="true" />
          {email ? (
            <span className="[overflow-wrap:anywhere]">
              Signed in as <span style={{ color: 'var(--ink-soft)' }}>{email}</span>
            </span>
          ) : (
            <span>Use a one-time email key to sign in and send.</span>
          )}
        </p>

        <button
          type="submit"
          disabled={status === 'sending' || draft.message.trim().length < 2}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer sm:w-auto"
          style={{
            fontFamily: 'var(--font-ui)',
            backgroundColor: 'var(--ink)',
            color: 'var(--bg)',
          }}
        >
          <span>
            {status === 'sending'
              ? 'Sending…'
              : email
                ? 'Send message'
                : 'Verify email to continue'}
          </span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      {error ? (
        <p
          className="text-[13px]"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
