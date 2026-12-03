'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, ArchiveRestore, Mail, MailOpen, RefreshCw, Reply, Trash2 } from 'lucide-react';
import { relativeTime } from '@/lib/author-draft';
import { PieceCard } from '@/components/account/piece-card';
import type { SharedPiece } from '@/lib/shared-piece';

export interface InboxMessage {
  id: string;
  createdAt: number;
  email: string;
  name: string;
  topic: string;
  message: string;
  piece?: SharedPiece;
  read: boolean;
  archived: boolean;
  replies?: { id: string; from: 'author' | 'visitor'; body: string; at: number }[];
  updatedAt?: number;
}

const lastAt = (m: InboxMessage): number => m.updatedAt ?? m.createdAt;

export interface InboxState {
  messages: InboxMessage[];
  storage: 'redis' | 'memory' | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  mark: (id: string, patch: Partial<Pick<InboxMessage, 'read' | 'archived'>>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Reply in the conversation; returns an error message or null. */
  reply: (id: string, body: string) => Promise<string | null>;
}

/** Loads the inbox and keeps it fresh while the room is open. */
export function useInbox(notify: (message: string) => void): InboxState {
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [storage, setStorage] = useState<InboxState['storage']>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch('/api/admin/inbox', { cache: 'no-store' });
      const data = (await res.json()) as {
        messages?: InboxMessage[];
        storage?: 'redis' | 'memory';
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Couldn’t open the inbox.');
        return;
      }
      setMessages(data.messages ?? []);
      setStorage(data.storage ?? null);
      setError(null);
    } catch {
      setError('Network hiccup. Tap refresh in a moment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetching on mount is this effect's whole job.
    void reload();
    const onFocus = (): void => {
      void reload();
    };
    const id = window.setInterval(onFocus, 60_000);
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, [reload]);

  const mark = useCallback(
    async (id: string, patch: Partial<Pick<InboxMessage, 'read' | 'archived'>>): Promise<void> => {
      // Optimistic: the list updates now, the server catches up.
      setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
      const res = await fetch(`/api/admin/inbox/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      }).catch(() => null);
      if (!res?.ok) {
        notify('Couldn’t update that message.');
        void reload();
      }
    },
    [notify, reload],
  );

  const remove = useCallback(
    async (id: string): Promise<void> => {
      setMessages((list) => list.filter((m) => m.id !== id));
      const res = await fetch(`/api/admin/inbox/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }).catch(() => null);
      if (res?.ok) {
        notify('Message deleted');
      } else {
        notify('Couldn’t delete that message.');
        void reload();
      }
    },
    [notify, reload],
  );

  const reply = useCallback(async (id: string, body: string): Promise<string | null> => {
    try {
      const res = await fetch(`/api/admin/inbox/${encodeURIComponent(id)}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      const data = (await res.json()) as { message?: InboxMessage; error?: string };
      if (!res.ok || !data.message) return data.error ?? 'Couldn’t send.';
      const updated = data.message;
      setMessages((list) => [updated, ...list.filter((m) => m.id !== updated.id)]);
      return null;
    } catch {
      return 'Network hiccup. Try again.';
    }
  }, []);

  return { messages, storage, loading, error, reload, mark, remove, reply };
}

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

function fullDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

function replyHref(m: InboxMessage): string {
  const quoted = m.message
    .split('\n')
    .map((l) => `> ${l}`)
    .join('\n');
  const greeting = m.name ? `Hi ${m.name.split(' ')[0] ?? m.name},` : 'Hi,';
  const params = new URLSearchParams({
    subject: `Re: ${m.topic}`,
    body: `${greeting}\n\n\n\nOn ${fullDate(m.createdAt)}, ${m.name || m.email} wrote:\n${quoted}`,
  });
  // URLSearchParams encodes spaces as "+", which mail apps show literally.
  return `mailto:${m.email}?${params.toString().replace(/\+/g, '%20')}`;
}

function ActionButton({
  onClick,
  icon,
  label,
  tone = 'default',
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  tone?: 'default' | 'danger';
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
      style={{
        ...ui,
        borderColor: 'var(--border)',
        color: tone === 'danger' ? 'var(--accent-rose)' : 'var(--ink-soft)',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

export function InboxPanel({ inbox }: { inbox: InboxState }): React.JSX.Element {
  const { messages, storage, loading, error, reload, mark, remove, reply } = inbox;
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState('');
  const [replying, setReplying] = useState(false);
  const [view, setView] = useState<'inbox' | 'archived'>('inbox');
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const shown = useMemo(
    () => messages.filter((m) => (view === 'archived' ? m.archived : !m.archived)),
    [messages, view],
  );
  const counts = useMemo(
    () => ({
      inbox: messages.filter((m) => !m.archived).length,
      archived: messages.filter((m) => m.archived).length,
    }),
    [messages],
  );

  const open = (m: InboxMessage): void => {
    const next = openId === m.id ? null : m.id;
    setOpenId(next);
    setConfirmId(null);
    setReplyDraft('');
    setReplyError('');
    if (next && !m.read) void mark(m.id, { read: true });
  };

  const refresh = async (): Promise<void> => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <section aria-label="Inbox">
      {storage === 'memory' ? (
        <p
          className="mb-4 rounded-xl border border-dashed p-3 text-[12.5px] leading-relaxed"
          style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--muted)' }}
        >
          <strong style={{ color: 'var(--accent-amber)' }}>Temporary inbox.</strong> Messages are
          kept in this server’s memory, so a restart or new deploy clears them. Connect Redis
          (Vercel KV or Upstash) to keep them for good.
        </p>
      ) : null}

      <div className="mb-4 flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center rounded-full border p-0.5"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
          role="group"
          aria-label="Folder"
        >
          {(
            [
              ['inbox', 'Inbox', counts.inbox],
              ['archived', 'Archived', counts.archived],
            ] as ['inbox' | 'archived', string, number][]
          ).map(([id, label, count]) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setView(id);
                  setOpenId(null);
                }}
                className="rounded-full px-3.5 py-2 sm:py-1.5 text-[13px] font-medium transition-colors cursor-pointer"
                style={{
                  ...ui,
                  backgroundColor: active ? 'var(--ink)' : 'transparent',
                  color: active ? 'var(--bg)' : 'var(--muted)',
                }}
              >
                {label} <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            void refresh();
          }}
          className="inline-flex size-10 items-center justify-center rounded-full border transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          aria-label="Check for new messages"
          title="Check for new messages"
        >
          <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error ? (
        <p className="mb-4 text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }} role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="py-16 text-center text-sm" style={{ ...ui, color: 'var(--muted)' }}>
          Opening the mail…
        </p>
      ) : shown.length === 0 ? (
        <div
          className="rounded-xl border border-dashed px-5 py-12 text-center"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <Mail className="mx-auto size-5" style={{ color: 'var(--muted)' }} />
          <p className="mt-3 text-lg" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            {view === 'archived' ? 'Nothing archived.' : 'No messages yet.'}
          </p>
          {view === 'inbox' ? (
            <p className="mt-1 text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
              When someone writes from the contact page, it lands here.
            </p>
          ) : null}
        </div>
      ) : (
        <ul className="divide-y rounded-xl border" style={{ borderColor: 'var(--border)' }}>
          {shown.map((m) => {
            const isOpen = openId === m.id;
            return (
              <li key={m.id} style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() => {
                    open(m);
                  }}
                  aria-expanded={isOpen}
                  className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--surface)] cursor-pointer"
                >
                  <span
                    className="mt-2 size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: m.read ? 'transparent' : 'var(--accent-rose)' }}
                    aria-label={m.read ? undefined : 'Unread'}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span
                        className="truncate text-[15px]"
                        style={{
                          ...ui,
                          color: 'var(--ink)',
                          fontWeight: m.read ? 400 : 600,
                        }}
                      >
                        {m.name || m.email}
                      </span>
                      <span className="shrink-0 text-[12px] tabular-nums" style={{ ...ui, color: 'var(--muted)' }}>
                        {relativeTime(lastAt(m))}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[12px]" style={{ ...ui, color: 'var(--accent)' }}>
                      {m.piece ? `On “${m.piece.title}”` : m.topic}
                    </span>
                    {isOpen ? null : (
                      <span
                        className="mt-1 block text-sm leading-relaxed line-clamp-2"
                        style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
                      >
                        {(() => {
                          const last = m.replies?.at(-1);
                          if (!last) return m.message;
                          return `${last.from === 'author' ? 'You: ' : ''}${last.body}`;
                        })()}
                      </span>
                    )}
                  </span>
                </button>

                {isOpen ? (
                  <div className="px-4 pb-4 pl-9">
                    <p className="text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                      {m.name ? `${m.name} · ` : ''}
                      <a href={`mailto:${m.email}`} className="underline underline-offset-2 break-all">
                        {m.email}
                      </a>{' '}
                      · {fullDate(m.createdAt)}
                    </p>
                    {m.piece ? (
                      <div className="mt-3">
                        <PieceCard piece={m.piece} caption={`${m.name || 'They'} wrote back about`} fill />
                      </div>
                    ) : null}
                    <p
                      className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed [overflow-wrap:anywhere]"
                      style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
                    >
                      {m.message}
                    </p>

                    {(m.replies ?? []).length > 0 ? (
                      <ol className="mt-4 space-y-3 border-l pl-4" style={{ borderColor: 'var(--border)' }} aria-label="Replies">
                        {(m.replies ?? []).map((r) => (
                          <li key={r.id}>
                            <p className="text-[12px]" style={{ ...ui, color: r.from === 'author' ? 'var(--accent-rose)' : 'var(--muted)' }}>
                              {r.from === 'author' ? 'You' : m.name || m.email} · {relativeTime(r.at)}
                            </p>
                            <p
                              className="mt-1 whitespace-pre-wrap text-[15px] leading-relaxed [overflow-wrap:anywhere]"
                              style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
                            >
                              {r.body}
                            </p>
                          </li>
                        ))}
                      </ol>
                    ) : null}

                    <form
                      className="mt-4 space-y-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!replyDraft.trim() || replying) return;
                        setReplying(true);
                        setReplyError('');
                        void reply(m.id, replyDraft).then((err) => {
                          setReplying(false);
                          if (err) {
                            setReplyError(err);
                          } else {
                            setReplyDraft('');
                          }
                        });
                      }}
                    >
                      <label htmlFor={`reply-${m.id}`} className="sr-only">
                        Reply to {m.name || m.email}
                      </label>
                      <textarea
                        id={`reply-${m.id}`}
                        rows={3}
                        maxLength={5000}
                        value={replyDraft}
                        onChange={(e) => {
                          setReplyDraft(e.target.value);
                        }}
                        placeholder="Write a reply…"
                        className="w-full resize-y rounded-xl border px-3.5 py-2.5 text-base sm:text-sm leading-relaxed outline-none focus:border-[var(--border-strong)]"
                        style={{ fontFamily: 'var(--font-body)', backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                      />
                      {replyError ? (
                        <p className="text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }} role="alert">
                          {replyError}
                        </p>
                      ) : null}
                      <button
                        type="submit"
                        disabled={!replyDraft.trim() || replying}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                        style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                      >
                        <Reply className="size-3.5" aria-hidden="true" />
                        {replying ? 'Sending…' : 'Reply'}
                      </button>
                    </form>

                    {confirmId === m.id ? (
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm" style={ui}>
                        <span style={{ color: 'var(--ink-soft)' }}>Delete for good?</span>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenId(null);
                            setConfirmId(null);
                            void remove(m.id);
                          }}
                          className="rounded-full px-3.5 py-2 text-[13px] font-medium cursor-pointer"
                          style={{ border: '1px solid var(--accent-rose)', color: 'var(--ink)' }}
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmId(null);
                          }}
                          className="rounded-full px-3.5 py-2 text-[13px] cursor-pointer"
                          style={{ color: 'var(--muted)' }}
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <a
                          href={replyHref(m)}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-colors hover:border-[var(--border-strong)]"
                          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                        >
                          <Mail className="size-3.5" aria-hidden="true" />
                          Email
                        </a>
                        <ActionButton
                          onClick={() => {
                            void mark(m.id, { archived: !m.archived });
                            setOpenId(null);
                          }}
                          icon={
                            m.archived ? (
                              <ArchiveRestore className="size-3.5" />
                            ) : (
                              <Archive className="size-3.5" />
                            )
                          }
                          label={m.archived ? 'Move to inbox' : 'Archive'}
                        />
                        <ActionButton
                          onClick={() => {
                            void mark(m.id, { read: false });
                            setOpenId(null);
                          }}
                          icon={<MailOpen className="size-3.5" />}
                          label="Mark unread"
                        />
                        <ActionButton
                          onClick={() => {
                            setConfirmId(m.id);
                          }}
                          icon={<Trash2 className="size-3.5" />}
                          label="Delete"
                          tone="danger"
                        />
                      </div>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
