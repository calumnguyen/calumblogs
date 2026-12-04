'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, PenLine, Send, Trash2, Users } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import { letterHtml } from '@/lib/email-letter';
import type { Letter } from '@/lib/newsletter';
import type { SentLetter, Subscriber } from '@/lib/subscribers';
import { AuthorHeading, AuthorShell, primaryAction } from './author-shell';
import { Modal, fieldClass, fieldStyle, iconBtn, labelClass } from './author-modal';
import { FormatToolbar } from './format-toolbar';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

export interface MailPiece {
  slug: string;
  title: string;
  kind: string;
  excerpt: string;
  url: string;
}

const KIND: Record<string, string> = { poem: 'poem', note: 'note', essay: 'essay', 'case-study': 'case study' };

const EMPTY = { subject: '', preheader: '', body: '', ctaLabel: '', ctaUrl: '' };

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Write a letter, see it as it lands in an inbox, send it to the list. */
export function MailManager({
  available,
  mailReady,
  siteUrl,
  pieces,
  subscribers,
  sent,
}: {
  available: boolean;
  mailReady: boolean;
  siteUrl: string;
  pieces: MailPiece[];
  subscribers: Subscriber[];
  sent: SentLetter[];
}): React.JSX.Element {
  const router = useRouter();
  const { notify } = useAccount();
  const id = useId();
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState<'test' | 'all' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [tab, setTab] = useState<'write' | 'preview'>('write');

  const confirmed = subscribers.filter((s) => s.confirmed);
  const letter: Letter = {
    subject: form.subject.trim(),
    preheader: form.preheader.trim() || undefined,
    body: form.body,
    cta: form.ctaLabel.trim() && form.ctaUrl.trim() ? { label: form.ctaLabel.trim(), url: form.ctaUrl.trim() } : null,
  };
  const ready = letter.subject.length > 0 && letter.body.trim().length > 1;

  const preview = useMemo(
    () =>
      letterHtml({
        subject: form.subject.trim() || 'Your subject',
        preheader: form.preheader,
        body: form.body.trim() || 'Start writing and the letter shows up here, the way it lands in an inbox.',
        cta: form.ctaLabel.trim() && form.ctaUrl.trim() ? { label: form.ctaLabel.trim(), url: form.ctaUrl.trim() } : null,
        siteUrl,
        unsubscribeUrl: `${siteUrl}/unsubscribe`,
      }),
    [form, siteUrl],
  );

  const startFrom = (slug: string): void => {
    const piece = pieces.find((p) => p.slug === slug);
    if (!piece) return;
    const kind = KIND[piece.kind] ?? 'piece';
    const quote = piece.excerpt
      ? piece.excerpt
          .split(/\n+/)
          .slice(0, 4)
          .map((l) => `> ${l}`)
          .join('\n')
      : '';
    setForm({
      subject: piece.title,
      preheader: `A new ${kind} on memento-mori.`,
      body: `There’s a new ${kind} up.\n\n${quote}${quote ? '\n\n' : ''}`,
      ctaLabel: `Read the ${kind}`,
      ctaUrl: piece.url,
    });
    bodyRef.current?.focus();
  };

  const send = async (test: boolean): Promise<void> => {
    setBusy(test ? 'test' : 'all');
    try {
      const res = await fetch('/api/admin/letters/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ letter, test }),
      });
      const data = (await res.json()) as { error?: string; count?: number; demo?: boolean; recipients?: number };
      if (!res.ok) {
        notify(data.error ?? 'Couldn’t send that.');
        return;
      }
      if (data.demo) {
        notify(`Demo: would go to ${String(data.recipients ?? 0)}. Connect Resend to really send.`);
      } else {
        notify(test ? 'Test sent to your inbox' : `Sent to ${String(data.count ?? 0)} people`);
      }
      if (!test) {
        setConfirming(false);
        setForm(EMPTY);
        router.refresh();
      }
    } catch {
      notify('Network hiccup. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const remove = async (email: string): Promise<void> => {
    try {
      const res = await fetch(`/api/admin/letters?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
      if (!res.ok) {
        notify('Couldn’t remove them.');
        return;
      }
      notify(`Removed ${email}`);
      setRemoving(null);
      router.refresh();
    } catch {
      notify('Network hiccup. Try again.');
    }
  };

  const set =
    (key: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
    };

  return (
    <AuthorShell section="mail">
      <AuthorHeading eyebrow="Letters" title="Mail" />
      <p className="-mt-2 mb-6 text-[13px] leading-relaxed" style={{ ...ui, color: 'var(--muted)' }}>
        Tell readers when there’s new writing or something changed. It goes to people who confirmed their email, each
        with a one-click unsubscribe.
      </p>

      {!available ? (
        <p role="status" className="border-y py-5 text-sm" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
          Connect Redis (Vercel KV or Upstash) to keep a mailing list.
        </p>
      ) : (
        <>
          {!mailReady ? (
            <p
              role="note"
              className="mb-6 rounded-xl border px-4 py-3 text-[13px] leading-relaxed"
              style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
            >
              Demo mode: no email service connected, so sending only shows what would happen. Add RESEND_API_KEY and a
              MAIL_FROM on your own domain to send for real.
            </p>
          ) : null}

          <div
            className="mb-4 inline-flex rounded-full border p-1 lg:hidden"
            style={{ borderColor: 'var(--border)' }}
            role="group"
            aria-label="View"
          >
            {(
              [
                ['write', 'Write', PenLine],
                ['preview', 'Preview', Eye],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => {
                  setTab(value);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium cursor-pointer"
                style={{
                  ...ui,
                  backgroundColor: tab === value ? 'var(--ink)' : undefined,
                  color: tab === value ? 'var(--bg)' : 'var(--muted)',
                }}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-label="Write the letter" className={`${tab === 'write' ? '' : 'max-lg:hidden'} space-y-4`}>
              {pieces.length > 0 ? (
                <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                  Start from a piece
                  <select
                    className={fieldClass}
                    style={fieldStyle}
                    value=""
                    onChange={(e) => {
                      startFrom(e.target.value);
                    }}
                  >
                    <option value="">Pick one to fill in the letter…</option>
                    {pieces.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.title} ({KIND[p.kind] ?? p.kind})
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                Subject
                <input className={fieldClass} style={fieldStyle} value={form.subject} maxLength={140} onChange={set('subject')} />
              </label>
              <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                Inbox preview line <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(optional)</span>
                <input
                  className={fieldClass}
                  style={fieldStyle}
                  value={form.preheader}
                  maxLength={160}
                  placeholder="Shown next to the subject in the inbox"
                  onChange={set('preheader')}
                />
              </label>
              <div>
                <label htmlFor={`${id}-body`} className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                  Letter
                </label>
                {/* Same padding as the writing canvas, which the toolbar's bleed expects. */}
                <div
                  className="mt-1.5 rounded-xl border px-5 pt-6 pb-2 sm:px-10 sm:pt-10"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <FormatToolbar area={bodyRef} />
                  <textarea
                    id={`${id}-body`}
                    ref={bodyRef}
                    value={form.body}
                    onChange={set('body')}
                    rows={12}
                    placeholder="Write it like a note to a friend."
                    className="field-bare block w-full resize-y bg-transparent py-1 text-[16px] leading-relaxed outline-none"
                    style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
                  />
                </div>
              </div>
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="sr-only">Button at the end</legend>
                <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                  Button text <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(optional)</span>
                  <input className={fieldClass} style={fieldStyle} value={form.ctaLabel} maxLength={60} onChange={set('ctaLabel')} />
                </label>
                <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                  Button link
                  <input
                    type="url"
                    className={fieldClass}
                    style={fieldStyle}
                    value={form.ctaUrl}
                    placeholder={`${siteUrl}/blogs/…`}
                    onChange={set('ctaUrl')}
                  />
                </label>
              </fieldset>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={!ready || busy !== null}
                  onClick={() => {
                    void send(true);
                  }}
                  className="min-h-11 rounded-full border px-4 text-[13px] font-medium disabled:opacity-40 cursor-pointer"
                  style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink-soft)' }}
                >
                  {busy === 'test' ? 'Sending…' : 'Send me a test'}
                </button>
                <button
                  type="button"
                  disabled={!ready || busy !== null || confirmed.length === 0}
                  onClick={() => {
                    setConfirming(true);
                  }}
                  className={`${primaryAction} disabled:opacity-40`}
                  style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                >
                  <Send className="size-4" aria-hidden="true" />
                  Send to {confirmed.length} {confirmed.length === 1 ? 'reader' : 'readers'}
                </button>
              </div>
            </section>

            <section aria-label="Preview" className={`${tab === 'preview' ? '' : 'max-lg:hidden'} lg:sticky lg:top-24 lg:self-start`}>
              <p className="mb-2 text-[12px] uppercase tracking-wider" style={{ ...ui, color: 'var(--muted)' }}>
                As it lands in an inbox
              </p>
              <iframe
                title="Email preview"
                srcDoc={preview}
                sandbox=""
                className="h-[640px] w-full rounded-2xl border bg-white"
                style={{ borderColor: 'var(--border)' }}
              />
            </section>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <section aria-labelledby={`${id}-subs`}>
              <h2
                id={`${id}-subs`}
                className="mb-3 flex items-center gap-2 text-lg"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                <Users className="size-4" style={{ color: 'var(--muted)' }} aria-hidden="true" />
                Readers on the list
                <span className="text-[13px] tabular-nums" style={{ ...ui, color: 'var(--muted)' }}>
                  {confirmed.length} confirmed
                  {subscribers.length > confirmed.length ? `, ${String(subscribers.length - confirmed.length)} waiting` : ''}
                </span>
              </h2>
              {subscribers.length === 0 ? (
                <p className="border-y py-6 text-center text-sm" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
                  Nobody yet. The sign-up box sits at the end of every piece.
                </p>
              ) : (
                <ul className="max-h-96 divide-y overflow-y-auto border-y" style={{ borderColor: 'var(--border)' }}>
                  {subscribers.map((s) => (
                    <li key={s.email} className="flex items-center gap-3 py-2" style={{ borderColor: 'var(--border)' }}>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px]" style={{ ...ui, color: 'var(--ink)' }}>
                          {s.email}
                        </p>
                        <p className="text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                          {s.confirmed ? `Since ${formatDate(s.confirmedAt ?? s.createdAt)}` : 'Hasn’t confirmed yet'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRemoving(s.email);
                        }}
                        className={iconBtn}
                        style={{ color: 'var(--ink-soft)' }}
                        aria-label={`Remove ${s.email}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby={`${id}-sent`}>
              <h2 id={`${id}-sent`} className="mb-3 text-lg" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                Sent
              </h2>
              {sent.length === 0 ? (
                <p className="border-y py-6 text-center text-sm" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
                  No letters yet.
                </p>
              ) : (
                <ul className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
                  {sent.map((l) => (
                    <li key={l.id} className="flex items-baseline justify-between gap-3 py-2.5" style={{ borderColor: 'var(--border)' }}>
                      <span className="truncate text-[15px]" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                        {l.subject}
                      </span>
                      <span className="shrink-0 text-[12px] tabular-nums" style={{ ...ui, color: 'var(--muted)' }}>
                        {formatDate(l.sentAt)} · {l.count === 0 ? 'demo' : `${String(l.count)} sent`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {confirming ? (
        <Modal
          labelledBy={`${id}-confirm`}
          onClose={() => {
            setConfirming(false);
          }}
        >
          <h2 id={`${id}-confirm`} className="pr-10 text-xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            Send “{letter.subject}”?
          </h2>
          <p className="mt-2 text-sm" style={{ ...ui, color: 'var(--muted)' }}>
            It goes to {confirmed.length} {confirmed.length === 1 ? 'reader' : 'readers'} right now. Emails can’t be
            unsent.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
              }}
              className="h-10 rounded-full px-4 text-[13px] cursor-pointer"
              style={{ ...ui, color: 'var(--ink-soft)' }}
            >
              Not yet
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => {
                void send(false);
              }}
              className={`${primaryAction} disabled:opacity-50`}
              style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              {busy === 'all' ? 'Sending…' : 'Send it'}
            </button>
          </div>
        </Modal>
      ) : null}

      {removing ? (
        <Modal
          labelledBy={`${id}-remove`}
          onClose={() => {
            setRemoving(null);
          }}
        >
          <h2 id={`${id}-remove`} className="pr-10 text-xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            Remove {removing}?
          </h2>
          <p className="mt-2 text-sm" style={{ ...ui, color: 'var(--muted)' }}>
            They stop getting letters. They can sign up again any time.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setRemoving(null);
              }}
              className="h-10 rounded-full px-4 text-[13px] cursor-pointer"
              style={{ ...ui, color: 'var(--ink-soft)' }}
            >
              Keep
            </button>
            <button
              type="button"
              onClick={() => {
                void remove(removing);
              }}
              className={primaryAction}
              style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              Remove
            </button>
          </div>
        </Modal>
      ) : null}
    </AuthorShell>
  );
}
