'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, ChevronUp, ImagePlus, PenLine, Plus, Trash2 } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import {
  HOBBY_GROUPS,
  HOBBY_KIND_LABEL,
  hobbyGroup,
  hobbySubtitle,
  type HobbyEntry,
  type HobbyGroup,
  type HobbyKind,
} from '@/lib/hobbies';
import { AuthorHeading, AuthorShell, primaryAction } from './author-shell';
import { Modal, fieldClass, fieldStyle, iconBtn, labelClass } from './author-modal';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };
const MAX_COVER_BYTES = 512 * 1024;
const FIRST_KIND: Record<HobbyGroup, HobbyKind> = { music: 'song', eyeing: 'eyeing', attended: 'attended' };

type Dialog = { mode: 'add'; kind: HobbyKind } | { mode: 'edit'; entry: HobbyEntry };

/** Off the clock, managed like a normal list: add, edit, reorder, delete. */
export function HobbiesManager({ available }: { available: boolean }): React.JSX.Element {
  const { notify } = useAccount();
  const [entries, setEntries] = useState<HobbyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [deleting, setDeleting] = useState<HobbyEntry | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch('/api/admin/hobbies', { cache: 'no-store' });
      const data = (await res.json()) as { entries?: HobbyEntry[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Couldn’t load your hobbies.');
        return;
      }
      setEntries(data.entries ?? []);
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

  const groups = useMemo(
    () =>
      HOBBY_GROUPS.map((g) => ({
        ...g,
        items: entries.filter((e) => hobbyGroup(e.kind) === g.id),
      })),
    [entries],
  );

  const move = async (entry: HobbyEntry, direction: 'up' | 'down'): Promise<void> => {
    // Move it on screen right away, then let the server confirm.
    setEntries((list) => {
      const group = list.filter((e) => hobbyGroup(e.kind) === hobbyGroup(entry.kind));
      const i = group.findIndex((e) => e.id === entry.id);
      const j = direction === 'up' ? i - 1 : i + 1;
      const other = group[j];
      if (!other) return list;
      return list.map((e) => (e.id === entry.id ? other : e.id === other.id ? entry : e));
    });
    setBusyId(entry.id);
    try {
      const res = await fetch(`/api/admin/hobbies/${encodeURIComponent(entry.id)}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction }),
      });
      if (!res.ok) notify('Couldn’t move that. Try again.');
    } catch {
      notify('Network hiccup. Try again.');
    } finally {
      setBusyId(null);
      void load();
    }
  };

  const remove = async (entry: HobbyEntry): Promise<void> => {
    setBusyId(entry.id);
    try {
      const res = await fetch(`/api/admin/hobbies/${encodeURIComponent(entry.id)}`, { method: 'DELETE' });
      if (res.ok || res.status === 404) {
        setEntries((list) => list.filter((e) => e.id !== entry.id));
        notify(`Deleted “${entry.name}”`);
        setDeleting(null);
      } else {
        notify('Couldn’t delete that. Try again.');
      }
    } catch {
      notify('Network hiccup. Try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AuthorShell section="hobbies">
      <AuthorHeading
        eyebrow="Off the clock"
        title="Hobbies"
        action={
          available ? (
            <button
              type="button"
              onClick={() => {
                setDialog({ mode: 'add', kind: 'song' });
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
        Shown on{' '}
        <Link
          href="/hobbies"
          target="_blank"
          className="inline-flex items-center gap-0.5 underline underline-offset-4 hover:text-[var(--ink)]"
          style={{ color: 'var(--ink-soft)' }}
        >
          Off the clock <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>{' '}
        in this order.
      </p>

      {!available ? (
        <p role="status" className="border-y py-5 text-sm" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
          Connect Redis (Vercel KV or Upstash) to manage hobbies from here.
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
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`hobby-group-${group.id}`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2
                  id={`hobby-group-${group.id}`}
                  className="text-[13px] font-medium"
                  style={{ ...ui, color: 'var(--accent-rose)' }}
                >
                  {group.label}{' '}
                  <span className="tabular-nums" style={{ color: 'var(--muted)' }}>
                    {group.items.length}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDialog({ mode: 'add', kind: FIRST_KIND[group.id] });
                  }}
                  className="inline-flex min-h-10 items-center gap-1 text-[13px] transition-colors hover:text-[var(--ink)] cursor-pointer"
                  style={{ ...ui, color: 'var(--muted)' }}
                  aria-label={`Add to ${group.label}`}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  Add
                </button>
              </div>

              {group.items.length === 0 ? (
                <p className="border-y py-5 text-[14px]" style={{ ...ui, color: 'var(--muted)', borderColor: 'var(--border)' }}>
                  Nothing here yet.
                </p>
              ) : (
                <ol className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
                  {group.items.map((entry, index) => (
                    <li key={entry.id} className="flex items-center gap-3 py-2.5" style={{ borderColor: 'var(--border)' }}>
                      <Image
                        src={entry.cover}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                        className="size-12 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px]" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                          {entry.name}
                        </p>
                        <p className="truncate text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                          {hobbySubtitle(entry)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col sm:flex-row" style={{ color: 'var(--muted)' }}>
                        <button
                          type="button"
                          onClick={() => void move(entry, 'up')}
                          disabled={index === 0 || busyId !== null}
                          className={`${iconBtn} max-sm:h-8`}
                          aria-label={`Move “${entry.name}” up`}
                        >
                          <ChevronUp className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void move(entry, 'down')}
                          disabled={index === group.items.length - 1 || busyId !== null}
                          className={`${iconBtn} max-sm:h-8`}
                          aria-label={`Move “${entry.name}” down`}
                        >
                          <ChevronDown className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDialog({ mode: 'edit', entry });
                        }}
                        className={iconBtn}
                        style={{ color: 'var(--ink-soft)' }}
                        aria-label={`Edit “${entry.name}”`}
                      >
                        <PenLine className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleting(entry);
                        }}
                        className={iconBtn}
                        style={{ color: 'var(--ink-soft)' }}
                        aria-label={`Delete “${entry.name}”`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          ))}
        </div>
      )}

      {dialog ? (
        <HobbyDialog
          dialog={dialog}
          onClose={() => {
            setDialog(null);
          }}
          onSaved={(message) => {
            setDialog(null);
            notify(message);
            void load();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDelete
          entry={deleting}
          busy={busyId === deleting.id}
          onCancel={() => {
            setDeleting(null);
          }}
          onConfirm={() => void remove(deleting)}
        />
      ) : null}
    </AuthorShell>
  );
}

function HobbyDialog({
  dialog,
  onClose,
  onSaved,
}: {
  dialog: Dialog;
  onClose: () => void;
  onSaved: (message: string) => void;
}): React.JSX.Element {
  const editing = dialog.mode === 'edit' ? dialog.entry : null;
  const [kind, setKind] = useState<HobbyKind>(editing ? editing.kind : dialog.mode === 'add' ? dialog.kind : 'song');
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const music = kind === 'song' || kind === 'album';

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const pickCover = (file: File | undefined): void => {
    setError('');
    if (!file) {
      setPreview(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > MAX_COVER_BYTES) {
      setError('The cover must be a JPG, PNG or WebP up to 512 KB.');
      if (fileRef.current) fileRef.current.value = '';
      setPreview(null);
      return;
    }
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (form: HTMLFormElement): Promise<void> => {
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      const res = await fetch(editing ? `/api/admin/hobbies/${encodeURIComponent(editing.id)}` : '/api/admin/hobbies', {
        method: editing ? 'PATCH' : 'POST',
        body: new FormData(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Couldn’t save. Try again.');
        return;
      }
      onSaved(editing ? 'Changes saved' : 'Added to Off the clock');
    } catch {
      setError('Network hiccup. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const cover = preview ?? editing?.cover ?? null;

  return (
    <Modal labelledBy="hobby-dialog-title" onClose={onClose}>
      <h2 id="hobby-dialog-title" className="pr-10 text-2xl tracking-tight" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
        {editing ? 'Edit entry' : 'Add an entry'}
      </h2>
      <form
        className="mt-5 space-y-4"
        style={{ ...ui, color: 'var(--ink)' }}
        onSubmit={(event) => {
          event.preventDefault();
          void submit(event.currentTarget);
        }}
      >
        <label className={labelClass}>
          Type
          <select
            name="kind"
            value={kind}
            onChange={(event) => {
              setKind(event.target.value as HobbyKind);
            }}
            className={fieldClass}
            style={fieldStyle}
          >
            {(Object.keys(HOBBY_KIND_LABEL) as HobbyKind[]).map((k) => (
              <option key={k} value={k}>
                {HOBBY_KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          {music ? 'Title' : 'Event name'}
          <input
            name="name"
            required
            maxLength={240}
            defaultValue={editing?.name}
            data-autofocus
            className={fieldClass}
            style={fieldStyle}
          />
        </label>

        {music ? (
          <label className={labelClass}>
            Artist(s)
            <input
              key="artists"
              name="artists"
              required
              maxLength={240}
              defaultValue={editing && 'artists' in editing ? editing.artists : undefined}
              className={fieldClass}
              style={fieldStyle}
            />
          </label>
        ) : (
          <>
            <label className={labelClass}>
              Location
              <input
                key="location"
                name="location"
                required
                maxLength={240}
                defaultValue={editing && 'location' in editing ? editing.location : undefined}
                className={fieldClass}
                style={fieldStyle}
              />
            </label>
            <label className={labelClass}>
              Date(s)
              <input
                key="dates"
                name="dates"
                required
                maxLength={240}
                placeholder="e.g. Mar 14, 2027 or Jun 5 to 7"
                defaultValue={editing && 'dates' in editing ? editing.dates : undefined}
                className={fieldClass}
                style={fieldStyle}
              />
            </label>
          </>
        )}

        <div>
          <span className={labelClass}>Cover image</span>
          <div className="mt-1.5 flex items-center gap-3">
            {cover ? (
              <Image src={cover} alt="" width={56} height={56} unoptimized className="size-14 shrink-0 rounded object-cover" />
            ) : (
              <span
                className="flex size-14 shrink-0 items-center justify-center rounded border border-dashed"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--muted)' }}
                aria-hidden="true"
              >
                <ImagePlus className="size-5" />
              </span>
            )}
            <label
              className="inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-[13px] transition-colors hover:border-[var(--ink-soft)] focus-within:border-[var(--ink-soft)]"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
            >
              {cover ? 'Replace image' : 'Choose image'}
              <input
                ref={fileRef}
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required={!editing}
                className="sr-only"
                onChange={(event) => {
                  pickCover(event.target.files?.[0]);
                }}
              />
            </label>
          </div>
          <p className="mt-1.5 text-[12px]" style={{ color: 'var(--muted)' }}>
            JPG, PNG or WebP, up to 512 KB.
          </p>
        </div>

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

function ConfirmDelete({
  entry,
  busy,
  onCancel,
  onConfirm,
}: {
  entry: HobbyEntry;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}): React.JSX.Element {
  return (
    <Modal labelledBy="hobby-delete-title" onClose={onCancel}>
      <h2 id="hobby-delete-title" className="pr-10 text-2xl tracking-tight" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
        Delete “{entry.name}”?
      </h2>
      <p className="mt-2 text-sm" style={{ ...ui, color: 'var(--muted)' }}>
        It comes off Off the clock right away. This can’t be undone.
      </p>
      <div className="mt-6 flex justify-end gap-2" style={ui}>
        <button
          type="button"
          onClick={onCancel}
          data-autofocus
          className="inline-flex h-10 items-center rounded-full border px-4 text-[13px] cursor-pointer"
          style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] font-medium disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-rose)', color: 'var(--bg)' }}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
