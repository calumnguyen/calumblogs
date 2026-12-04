'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Check, EyeOff, Heart, MailOpen, PenLine, Plus, Star, Trash2 } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import { CitySearch } from '@/components/crush/crush-gate';
import { MONTHS } from '@/lib/crush-shared';
import type { CrushSettings } from '@/lib/crush-store';
import type { ReadingEntry } from '@/lib/reading-history';
import { AuthorHeading, AuthorShell, primaryAction } from './author-shell';
import { Modal, fieldClass, fieldStyle, iconBtn, labelClass } from './author-modal';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

export interface CrushManagerPiece {
  slug: string;
  title: string;
  date: string;
  hidden: boolean;
  featured: boolean;
  /** How far the crush got in it, if they've opened it. */
  reading: ReadingEntry | null;
}

function when(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

/** Opened or not, and how far: what the crush has done with one letter. */
function TheirReading({ entry, name }: { entry: ReadingEntry | null; name: string }): React.JSX.Element {
  const who = name || 'They';
  if (!entry) {
    return (
      <span className="inline-flex items-center gap-1" style={{ color: 'var(--muted)' }}>
        Not opened yet
      </span>
    );
  }
  const read = entry.progress >= 100;
  return (
    <span
      className="inline-flex flex-wrap items-center gap-x-1"
      style={{ color: read ? '#e0274a' : 'var(--ink-soft)' }}
    >
      {read ? (
        <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <MailOpen className="size-3" aria-hidden="true" />
      )}
      {read ? `${who} read it` : `${who} opened it · ${String(entry.progress)}% in`}
      <time
        dateTime={new Date(entry.updatedAt).toISOString()}
        style={{ color: 'var(--muted)' }}
        suppressHydrationWarning
      >
        · {when(entry.updatedAt)}
      </time>
    </span>
  );
}

/** Who the crush corner is for, its three answers, and the pieces in it. */
export function CrushManager({
  available,
  initial,
  pieces,
}: {
  available: boolean;
  initial: CrushSettings;
  pieces: CrushManagerPiece[];
}): React.JSX.Element {
  const router = useRouter();
  const { notify } = useAccount();
  const [form, setForm] = useState<CrushSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<CrushManagerPiece | null>(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  // Only letters they can actually see count toward "read N of M".
  const visible = pieces.filter((p) => !p.hidden);
  const visibleCount = visible.length;
  const readCount = visible.filter((p) => (p.reading?.progress ?? 0) >= 100).length;
  const openedCount = visible.filter((p) => p.reading && p.reading.progress < 100).length;

  const save = async (): Promise<void> => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/crush', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: form }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error ?? 'Couldn’t save that.');
        return;
      }
      notify('Saved');
      router.refresh();
    } catch {
      notify('Network hiccup. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (piece: CrushManagerPiece): Promise<void> => {
    try {
      const res = await fetch(`/api/admin/crush/pieces?slug=${encodeURIComponent(piece.slug)}`, { method: 'DELETE' });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error ?? 'Couldn’t delete that.');
        return;
      }
      notify(`Deleted “${piece.title}”`);
      setDeleting(null);
      router.refresh();
    } catch {
      notify('Network hiccup. Try again.');
    }
  };

  return (
    <AuthorShell section="crush">
      <AuthorHeading
        eyebrow="You know who"
        title="Crush"
        action={
          <Link
            href="/write?new=crush"
            className={primaryAction}
            style={{ ...ui, backgroundColor: '#e0274a', color: '#fff' }}
          >
            <Plus className="size-4" aria-hidden="true" />
            New piece
          </Link>
        }
      />
      <p className="-mt-2 mb-8 text-[13px] leading-relaxed" style={{ ...ui, color: 'var(--muted)' }}>
        Pieces marked “For crush” live only at{' '}
        <Link
          href="/crush"
          target="_blank"
          className="inline-flex items-center gap-0.5 underline underline-offset-4 hover:text-[var(--ink)]"
          style={{ color: 'var(--ink-soft)' }}
        >
          /crush <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
        , never in the reading room, search or the repo. Only your crush and you can open them.
      </p>

      {!available ? (
        <p
          role="status"
          className="border-y py-5 text-sm"
          style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}
        >
          Connect Redis (Vercel KV or Upstash) to set this up.
        </p>
      ) : (
        <>
          <section
            aria-labelledby="crush-who"
            className="rounded-2xl border p-5 sm:p-6"
            style={{ borderColor: 'var(--border)' }}
          >
            <h2 id="crush-who" className="text-lg" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
              Who it’s for
            </h2>
            <p className="mt-1 text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
              The sign-in key only ever goes to this address. Their account comes with this name.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                Their name
                <input
                  className={fieldClass}
                  style={fieldStyle}
                  value={form.name}
                  maxLength={60}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                  }}
                />
              </label>
              <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                Their email
                <input
                  type="email"
                  className={fieldClass}
                  style={fieldStyle}
                  value={form.email}
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                  }}
                />
              </label>
            </div>

            <h3 className="mt-6 text-[13px] font-medium" style={{ ...ui, color: 'var(--ink)' }}>
              The answers at the door
            </h3>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <label className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                Birth month
                <select
                  className={fieldClass}
                  style={fieldStyle}
                  value={form.month}
                  onChange={(e) => {
                    setForm({ ...form, month: Number(e.target.value) });
                  }}
                >
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              <div className={labelClass} style={{ ...ui, color: 'var(--ink-soft)' }}>
                City
                <div className="mt-1.5">
                  <CitySearch
                    value={form.city}
                    onPick={(city) => {
                      if (city) setForm({ ...form, city });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              {dirty ? (
                <span className="text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                  Unsaved changes
                </span>
              ) : null}
              <button
                type="button"
                disabled={!dirty || saving}
                onClick={() => {
                  void save();
                }}
                className={`${primaryAction} disabled:opacity-40`}
                style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </section>

          <section aria-labelledby="crush-pieces" className="mt-8">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2
                id="crush-pieces"
                className="text-lg"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
              >
                Pieces for them
              </h2>
              {visibleCount > 0 ? (
                <p className="text-[13px]" style={{ ...ui, color: 'var(--ink-soft)' }}>
                  {initial.name || 'They'}{' '}
                  {readCount === 0 ? 'hasn’t read any yet' : `has read ${String(readCount)} of ${String(visibleCount)}`}
                  {openedCount > 0 ? ` · ${String(openedCount)} in progress` : ''}
                </p>
              ) : null}
            </div>
            {pieces.length === 0 ? (
              <p
                className="border-y py-6 text-center text-sm"
                style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}
              >
                None yet. Write one and pick “For crush” as the kind.
              </p>
            ) : (
              <ul className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
                {pieces.map((p) => (
                  <li key={p.slug} className="flex items-center gap-3 py-3" style={{ borderColor: 'var(--border)' }}>
                    <Heart
                      className="size-4 shrink-0"
                      style={{ color: '#e0274a' }}
                      fill="currentColor"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/crush/${p.slug}`}
                        className="block truncate text-[15px] hover:underline"
                        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                      >
                        {p.title}
                      </Link>
                      <p className="flex items-center gap-2 text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                        {p.date}
                        {p.featured ? (
                          <span className="inline-flex items-center gap-0.5">
                            <Star className="size-3" aria-hidden="true" /> Featured
                          </span>
                        ) : null}
                        {p.hidden ? (
                          <span className="inline-flex items-center gap-0.5">
                            <EyeOff className="size-3" aria-hidden="true" /> Hidden
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[12px]" style={ui}>
                        <TheirReading entry={p.reading} name={initial.name} />
                      </p>
                    </div>
                    <Link
                      href={`/write?edit=${encodeURIComponent(p.slug)}`}
                      className={iconBtn}
                      style={{ color: 'var(--ink-soft)' }}
                      aria-label={`Edit “${p.title}”`}
                    >
                      <PenLine className="size-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleting(p);
                      }}
                      className={iconBtn}
                      style={{ color: 'var(--ink-soft)' }}
                      aria-label={`Delete “${p.title}”`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
              Feature, hide and reorder them from Writing → Pieces, like any other piece.
            </p>
          </section>
        </>
      )}

      {deleting ? (
        <Modal
          labelledBy="crush-delete-title"
          onClose={() => {
            setDeleting(null);
          }}
        >
          <h2
            id="crush-delete-title"
            className="pr-10 text-xl"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            Delete “{deleting.title}”?
          </h2>
          <p className="mt-2 text-sm" style={{ ...ui, color: 'var(--muted)' }}>
            It disappears from their corner right away. This can’t be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDeleting(null);
              }}
              className="h-10 rounded-full px-4 text-[13px] cursor-pointer"
              style={{ ...ui, color: 'var(--ink-soft)' }}
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={() => {
                void remove(deleting);
              }}
              className={primaryAction}
              style={{ ...ui, backgroundColor: '#e0274a', color: '#fff' }}
            >
              Delete
            </button>
          </div>
        </Modal>
      ) : null}
    </AuthorShell>
  );
}
