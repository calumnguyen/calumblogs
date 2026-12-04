'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, ChevronUp, PenLine, Plus, Trash2 } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import type { ManagedQuote } from '@/lib/quote-store';
import { AuthorHeading, AuthorShell, primaryAction } from './author-shell';
import { Modal, fieldClass, fieldStyle, iconBtn, labelClass } from './author-modal';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };
const MAX_TEXT = 240;

/** A piece a quote can come from. */
export interface QuotePiece {
  slug: string;
  title: string;
  hidden: boolean;
}

type Dialog = { mode: 'add' } | { mode: 'edit'; quote: ManagedQuote };

const newId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `q-${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`;

/** The rotating lines on the welcome screen and in the reading room. */
export function QuotesManager({ available, pieces }: { available: boolean; pieces: QuotePiece[] }): React.JSX.Element {
  const { notify } = useAccount();
  const [quotes, setQuotes] = useState<ManagedQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [deleting, setDeleting] = useState<ManagedQuote | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch('/api/admin/quotes', { cache: 'no-store' });
      const data = (await res.json()) as { quotes?: ManagedQuote[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Couldn’t load the quotes.');
        return;
      }
      setQuotes(data.quotes ?? []);
      setError('');
    } catch {
      setError('Network hiccup. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (available) void load();
    else setLoading(false);
  }, [available, load]);

  /** Saves the whole list; shows it at once and rolls back if the save fails. */
  const save = async (next: ManagedQuote[], message?: string): Promise<boolean> => {
    const before = quotes;
    setQuotes(next);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/quotes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quotes: next }),
      });
      const data = (await res.json()) as { quotes?: ManagedQuote[]; error?: string };
      if (!res.ok) {
        setQuotes(before);
        notify(data.error ?? 'Couldn’t save that. Try again.');
        return false;
      }
      if (data.quotes) setQuotes(data.quotes);
      if (message) notify(message);
      return true;
    } catch {
      setQuotes(before);
      notify('Network hiccup. Try again.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const move = (index: number, direction: -1 | 1): void => {
    const j = index + direction;
    const a = quotes[index];
    const b = quotes[j];
    if (!a || !b) return;
    const next = [...quotes];
    next[index] = b;
    next[j] = a;
    void save(next);
  };

  const titleOf = (slug: string): QuotePiece | undefined => pieces.find((p) => p.slug === slug);

  return (
    <AuthorShell section="quotes">
      <AuthorHeading
        eyebrow="Rotating lines"
        title="Quotes"
        action={
          available ? (
            <button
              type="button"
              onClick={() => {
                setDialog({ mode: 'add' });
              }}
              className={primaryAction}
              style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add
            </button>
          ) : null
        }
      />
      <p className="-mt-2 mb-8 text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
        These lines take turns on the{' '}
        <Link
          href="/blogs"
          target="_blank"
          className="inline-flex items-center gap-0.5 underline underline-offset-4 hover:text-[var(--ink)]"
          style={{ color: 'var(--ink-soft)' }}
        >
          reading room <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>{' '}
        and the welcome screen, in this order. Each one links to the piece it comes from.
      </p>

      {!available ? (
        <p role="status" className="border-y py-5 text-sm" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
          Connect Redis (Vercel KV or Upstash) to manage quotes from here.
        </p>
      ) : loading ? (
        <p className="py-12 text-center text-sm" style={{ ...ui, color: 'var(--muted)' }}>
          Loading…
        </p>
      ) : error ? (
        <div role="alert" className="border-y py-5 text-sm" style={{ ...ui, color: 'var(--ink-soft)', borderColor: 'var(--border)' }}>
          {error}{' '}
          <button type="button" onClick={() => void load()} className="underline underline-offset-4 cursor-pointer">
            Try again
          </button>
        </div>
      ) : quotes.length === 0 ? (
        <p className="border-y py-5 text-[14px]" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
          No quotes yet. The welcome screen shows the first line of “A train of many thoughts” until you add one.
        </p>
      ) : (
        <ol className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
          {quotes.map((quote, index) => {
            const piece = titleOf(quote.slug);
            return (
              <li key={quote.id} className="flex items-center gap-3 py-3" style={{ borderColor: 'var(--border)' }}>
                <span className="w-5 shrink-0 text-right text-[12px] tabular-nums" style={{ ...ui, color: 'var(--muted)' }}>
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="line-clamp-2 text-[15px] italic leading-snug"
                    style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
                  >
                    “{quote.text}”
                  </p>
                  <p className="mt-0.5 truncate text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                    {quote.source}
                    {!piece ? (
                      <span style={{ color: 'var(--accent-rose)' }}> · piece not found</span>
                    ) : piece.hidden ? (
                      <span style={{ color: 'var(--accent-rose)' }}> · piece is hidden</span>
                    ) : null}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col sm:flex-row" style={{ color: 'var(--muted)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      move(index, -1);
                    }}
                    disabled={index === 0 || saving}
                    className={`${iconBtn} max-sm:h-8`}
                    aria-label={`Move quote ${String(index + 1)} up`}
                  >
                    <ChevronUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      move(index, 1);
                    }}
                    disabled={index === quotes.length - 1 || saving}
                    className={`${iconBtn} max-sm:h-8`}
                    aria-label={`Move quote ${String(index + 1)} down`}
                  >
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDialog({ mode: 'edit', quote });
                  }}
                  className={iconBtn}
                  style={{ color: 'var(--ink-soft)' }}
                  aria-label={`Edit quote ${String(index + 1)}`}
                >
                  <PenLine className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleting(quote);
                  }}
                  className={iconBtn}
                  style={{ color: 'var(--ink-soft)' }}
                  aria-label={`Delete quote ${String(index + 1)}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {dialog ? (
        <QuoteDialog
          dialog={dialog}
          pieces={pieces}
          saving={saving}
          onClose={() => {
            setDialog(null);
          }}
          onSubmit={async (fields) => {
            const next =
              dialog.mode === 'edit'
                ? quotes.map((q) => (q.id === dialog.quote.id ? { ...q, ...fields } : q))
                : [...quotes, { id: newId(), ...fields }];
            const ok = await save(next, dialog.mode === 'edit' ? 'Quote saved' : 'Quote added');
            if (ok) setDialog(null);
          }}
        />
      ) : null}

      {deleting ? (
        <Modal
          labelledBy="quote-delete-title"
          onClose={() => {
            setDeleting(null);
          }}
        >
          <h2 id="quote-delete-title" className="pr-10 text-2xl tracking-tight" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            Delete this quote?
          </h2>
          <p className="mt-2 text-[15px] italic" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
            “{deleting.text}”
          </p>
          <p className="mt-2 text-sm" style={{ ...ui, color: 'var(--muted)' }}>
            It stops rotating on the site right away. The piece itself stays.
          </p>
          <div className="mt-6 flex justify-end gap-2" style={ui}>
            <button
              type="button"
              onClick={() => {
                setDeleting(null);
              }}
              data-autofocus
              className="inline-flex h-10 items-center rounded-full border px-4 text-[13px] cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                const target = deleting;
                void save(
                  quotes.filter((q) => q.id !== target.id),
                  'Quote deleted',
                ).then((ok) => {
                  if (ok) setDeleting(null);
                });
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] font-medium disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-rose)', color: 'var(--bg)' }}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              {saving ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </Modal>
      ) : null}
    </AuthorShell>
  );
}

function QuoteDialog({
  dialog,
  pieces,
  saving,
  onClose,
  onSubmit,
}: {
  dialog: Dialog;
  pieces: QuotePiece[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (fields: Omit<ManagedQuote, 'id'>) => Promise<void>;
}): React.JSX.Element {
  const editing = dialog.mode === 'edit' ? dialog.quote : null;
  const [text, setText] = useState(editing?.text ?? '');
  const [slug, setSlug] = useState(editing?.slug ?? '');
  const [source, setSource] = useState(editing?.source ?? '');
  const [error, setError] = useState('');
  const known = pieces.some((p) => p.slug === slug);

  return (
    <Modal labelledBy="quote-dialog-title" onClose={onClose}>
      <h2 id="quote-dialog-title" className="pr-10 text-2xl tracking-tight" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
        {editing ? 'Edit quote' : 'Add a quote'}
      </h2>
      <form
        className="mt-5 space-y-4"
        style={{ ...ui, color: 'var(--ink)' }}
        onSubmit={(event) => {
          event.preventDefault();
          if (saving) return;
          if (!text.trim() || !slug || !source.trim()) {
            setError('Add the line and pick the piece it comes from.');
            return;
          }
          setError('');
          void onSubmit({ text: text.trim(), slug, source: source.trim() });
        }}
      >
        <label className={labelClass}>
          The line
          <textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value);
            }}
            required
            rows={3}
            maxLength={MAX_TEXT}
            data-autofocus
            placeholder="I hear a train approaching…"
            className={`${fieldClass} resize-none leading-relaxed`}
            style={{ ...fieldStyle, fontFamily: 'var(--font-body)' }}
          />
          <span className="mt-1 block text-right text-[12px] font-normal tabular-nums" style={{ color: 'var(--muted)' }}>
            {text.length}/{MAX_TEXT}
          </span>
        </label>

        <label className={labelClass}>
          From the piece
          <select
            value={slug}
            required
            onChange={(event) => {
              const next = event.target.value;
              const prev = pieces.find((p) => p.slug === slug);
              // Follow the piece's title unless the label was changed by hand.
              if (!source.trim() || source === prev?.title) {
                setSource(pieces.find((p) => p.slug === next)?.title ?? '');
              }
              setSlug(next);
            }}
            className={fieldClass}
            style={fieldStyle}
          >
            <option value="" disabled>
              Choose a piece…
            </option>
            {!known && slug ? <option value={slug}>{source || slug} (not found)</option> : null}
            {pieces.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
                {p.hidden ? ' (hidden)' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          Shown as
          <input
            value={source}
            onChange={(event) => {
              setSource(event.target.value);
            }}
            required
            maxLength={120}
            className={fieldClass}
            style={fieldStyle}
          />
          <span className="mt-1 block text-[12px] font-normal" style={{ color: 'var(--muted)' }}>
            The caption under the quote. Usually the piece’s title.
          </span>
        </label>

        {error ? (
          <p role="alert" className="text-[13px]" style={{ color: 'var(--accent-rose)' }}>
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-full border px-4 text-[13px] cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
