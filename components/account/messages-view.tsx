'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Mail,
  MailOpen,
  Send,
  Trash2,
} from 'lucide-react';
import { relativeTime } from '@/lib/author-draft';
import { useAccount } from './account-provider';
import {
  SignedOutNotice,
  fieldStyle,
  primaryBtn,
  quietBtn,
  ui,
} from './account-portal';
import { PieceCard } from './piece-card';
import type { SharedPiece } from '@/lib/shared-piece';

interface Reply {
  id: string;
  from: 'author' | 'visitor';
  body: string;
  at: number;
}

interface Thread {
  id: string;
  createdAt: number;
  updatedAt: number;
  topic: string;
  message: string;
  piece?: SharedPiece;
  replies: Reply[];
  unread: boolean;
  archived: boolean;
}

const PAGE_SIZE = 10;

function lastLine(t: Thread): { who: string; text: string } {
  const last = t.replies.at(-1);
  if (!last) return { who: 'You', text: t.message };
  return { who: last.from === 'author' ? 'Calum' : 'You', text: last.body };
}

function Bubble({
  from,
  body,
  at,
}: {
  from: 'author' | 'visitor';
  body: string;
  at: number;
}): React.JSX.Element {
  const mine = from === 'visitor';
  return (
    <li className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
      <div
        className="max-w-[85%] rounded-2xl border px-4 py-3 text-[16px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
        style={{
          fontFamily: 'var(--font-body)',
          color: 'var(--ink)',
          borderColor: mine
            ? 'var(--border)'
            : 'color-mix(in srgb, var(--accent-rose) 45%, transparent)',
          backgroundColor: mine
            ? 'var(--surface)'
            : 'color-mix(in srgb, var(--accent-rose) 8%, var(--surface))',
        }}
      >
        {body}
      </div>
      <span
        className="mt-1 px-1 text-[12px]"
        style={{ ...ui, color: 'var(--muted)' }}
      >
        {mine ? 'You' : 'Calum'} · {relativeTime(at)}
      </span>
    </li>
  );
}

/** The visitor's conversations with Calum. */
export function MessagesView(): React.JSX.Element {
  const { email, author, refreshMessages, notify } = useAccount();
  const [view, setView] = useState<'inbox' | 'archived'>('inbox');
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch('/api/messages', { cache: 'no-store' });
      const data = (await res.json()) as { threads?: Thread[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Couldn’t load your messages.');
        return;
      }
      setThreads(data.threads ?? []);
      setError('');
    } catch {
      setError('Network hiccup. Try again.');
    }
  }, []);

  useEffect(() => {
    if (!email || author) return;
    void load();
  }, [email, author, load]);

  const open = openId ? threads?.find((t) => t.id === openId) : undefined;

  const counts = useMemo(
    () => ({
      inbox: (threads ?? []).filter((t) => !t.archived).length,
      archived: (threads ?? []).filter((t) => t.archived).length,
    }),
    [threads],
  );
  const inView = useMemo(
    () =>
      (threads ?? []).filter((t) =>
        view === 'archived' ? t.archived : !t.archived,
      ),
    [threads, view],
  );
  const pages = Math.max(1, Math.ceil(inView.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = inView.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const backToList = (): void => {
    setOpenId(null);
    setDraft('');
    setConfirmDelete(false);
    setError('');
  };

  /** Archive / move back / mark unread — your view only. */
  const organize = async (
    thread: Thread,
    patch: { archived?: boolean; unread?: boolean },
    done: string,
  ): Promise<void> => {
    try {
      const res = await fetch(
        `/api/messages/${encodeURIComponent(thread.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        },
      );
      const data = (await res.json()) as { thread?: Thread; error?: string };
      if (!res.ok || !data.thread) {
        notify(data.error ?? 'Couldn’t update that.');
        return;
      }
      const updated = data.thread;
      setThreads(
        (list) => list?.map((t) => (t.id === updated.id ? updated : t)) ?? null,
      );
      backToList();
      notify(done);
      void refreshMessages();
    } catch {
      notify('Network hiccup. Try again.');
    }
  };

  const removeThread = async (thread: Thread): Promise<void> => {
    try {
      const res = await fetch(
        `/api/messages/${encodeURIComponent(thread.id)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) {
        notify('Couldn’t delete that.');
        return;
      }
      setThreads((list) => list?.filter((t) => t.id !== thread.id) ?? null);
      backToList();
      notify('Conversation deleted');
      void refreshMessages();
    } catch {
      notify('Network hiccup. Try again.');
    }
  };

  // Opening a conversation marks Calum's replies as seen.
  useEffect(() => {
    if (!open?.unread) return;
    void fetch(`/api/messages/${encodeURIComponent(open.id)}`, {
      method: 'PATCH',
    }).then(() => {
      setThreads(
        (list) =>
          list?.map((t) => (t.id === open.id ? { ...t, unread: false } : t)) ??
          null,
      );
      void refreshMessages();
    });
  }, [open, refreshMessages]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [openId]);

  const send = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!open || !draft.trim() || sending) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch(`/api/messages/${encodeURIComponent(open.id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: draft }),
      });
      const data = (await res.json()) as { thread?: Thread; error?: string };
      if (!res.ok || !data.thread) {
        setError(data.error ?? 'Couldn’t send.');
        return;
      }
      const updated = data.thread;
      setThreads((list) => [
        updated,
        ...(list ?? []).filter((t) => t.id !== updated.id),
      ]);
      setDraft('');
    } catch {
      setError('Network hiccup. Try again.');
    } finally {
      setSending(false);
    }
  };

  if (email === undefined)
    return <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-14" />;
  if (!email)
    return (
      <SignedOutNotice
        title="Messages"
        text="Sign in to see your conversations with Calum."
      />
    );
  if (author) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
        <h1
          className="text-[2rem] sm:text-5xl tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          Messages
        </h1>
        <Link
          href="/write/inbox"
          className={`${primaryBtn} mt-6`}
          style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
        >
          Open your inbox
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
      {open ? (
        <>
          <button
            type="button"
            onClick={backToList}
            className="-ml-1 inline-flex items-center gap-1.5 px-1 py-2 text-sm transition-colors hover:text-[var(--ink)] cursor-pointer"
            style={{ ...ui, color: 'var(--muted)' }}
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> All messages
          </button>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-4 text-[1.75rem] sm:text-4xl leading-tight tracking-tight outline-none"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            {open.piece ? `On “${open.piece.title}”` : open.topic}
          </h1>

          {confirmDelete ? (
            <div
              className="mt-4 space-y-3 rounded-xl border p-4"
              style={{ borderColor: 'var(--accent-rose)' }}
              role="alertdialog"
              aria-labelledby="del-thread-q"
            >
              <p
                id="del-thread-q"
                className="text-[15px]"
                style={{ ...ui, color: 'var(--ink)' }}
              >
                Delete this conversation from your messages? Calum keeps his
                copy.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    void removeThread(open);
                  }}
                  className={quietBtn}
                  style={{
                    ...ui,
                    borderColor: 'var(--accent-rose)',
                    color: 'var(--ink)',
                  }}
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                  }}
                  className={quietBtn}
                  style={{
                    ...ui,
                    borderColor: 'var(--border)',
                    color: 'var(--ink-soft)',
                  }}
                >
                  Keep
                </button>
              </div>
            </div>
          ) : (
            <div
              className="mt-4 flex flex-wrap gap-2"
              role="group"
              aria-label="Conversation actions"
            >
              <button
                type="button"
                onClick={() => {
                  void organize(
                    open,
                    { archived: !open.archived },
                    open.archived ? 'Moved to inbox' : 'Archived',
                  );
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                style={{
                  ...ui,
                  borderColor: 'var(--border)',
                  color: 'var(--ink-soft)',
                }}
              >
                {open.archived ? (
                  <ArchiveRestore className="size-3.5" aria-hidden="true" />
                ) : (
                  <Archive className="size-3.5" aria-hidden="true" />
                )}
                {open.archived ? 'Move to inbox' : 'Archive'}
              </button>
              <button
                type="button"
                onClick={() => {
                  void organize(open, { unread: true }, 'Marked unread');
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                style={{
                  ...ui,
                  borderColor: 'var(--border)',
                  color: 'var(--ink-soft)',
                }}
              >
                <MailOpen className="size-3.5" aria-hidden="true" />
                Mark unread
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(true);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                style={{
                  ...ui,
                  borderColor: 'var(--border)',
                  color: 'var(--accent-rose)',
                }}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Delete
              </button>
            </div>
          )}

          <ol className="mt-6 space-y-4" aria-label="Conversation">
            {open.piece ? (
              <li>
                <PieceCard piece={open.piece} caption="You wrote back about" align="end" />
              </li>
            ) : null}
            <Bubble from="visitor" body={open.message} at={open.createdAt} />
            {open.replies.map((r) => (
              <Bubble key={r.id} from={r.from} body={r.body} at={r.at} />
            ))}
          </ol>
          <form
            onSubmit={(e) => {
              void send(e);
            }}
            className="mt-8 space-y-2"
          >
            <label htmlFor="reply-body" className="sr-only">
              Reply to Calum
            </label>
            <textarea
              id="reply-body"
              rows={4}
              maxLength={5000}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
              }}
              placeholder="Write a reply…"
              className="w-full resize-y rounded-xl border px-4 py-3 text-base leading-relaxed outline-none focus:border-[var(--border-strong)]"
              style={{ ...fieldStyle, fontFamily: 'var(--font-body)' }}
            />
            {error ? (
              <p
                className="text-[13px]"
                style={{ ...ui, color: 'var(--accent-rose)' }}
                role="alert"
              >
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              className={`${primaryBtn} gap-1.5`}
              style={{
                ...ui,
                backgroundColor: 'var(--ink)',
                color: 'var(--bg)',
              }}
            >
              <Send className="size-3.5" aria-hidden="true" />
              {sending ? 'Sending…' : 'Send'}
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="flex items-baseline justify-between gap-4">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em] outline-none"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              Messages
            </h1>
            <Link
              href="/contact"
              className="py-2 text-[13px] underline underline-offset-4"
              style={{ ...ui, color: 'var(--ink)' }}
            >
              New message
            </Link>
          </div>

          {error ? (
            <p
              className="mt-4 text-[13px]"
              style={{ ...ui, color: 'var(--accent-rose)' }}
              role="alert"
            >
              {error}
            </p>
          ) : null}

          {threads && threads.length > 0 ? (
            <div
              className="mt-6 inline-flex items-center rounded-full border p-0.5"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
              }}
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
                      setPage(1);
                    }}
                    className="rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer"
                    style={{
                      ...ui,
                      backgroundColor: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--bg)' : 'var(--muted)',
                    }}
                  >
                    {label}{' '}
                    <span className="tabular-nums opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {threads === null ? (
            <p
              className="mt-10 text-sm"
              style={{ ...ui, color: 'var(--muted)' }}
            >
              Loading…
            </p>
          ) : inView.length === 0 ? (
            <div
              className="mt-8 flex items-center gap-3 rounded-xl border border-dashed px-4 py-5"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <Mail
                className="size-4 shrink-0"
                style={{ color: 'var(--muted)' }}
                aria-hidden="true"
              />
              <p
                className="flex-1 text-[14px]"
                style={{ ...ui, color: 'var(--ink-soft)' }}
              >
                {threads.length === 0
                  ? 'Messages you send Calum, and his replies, show up here.'
                  : view === 'archived'
                    ? 'Nothing archived.'
                    : 'Your inbox is clear.'}
              </p>
            </div>
          ) : (
            <>
              <ul
                className="mt-4 divide-y border-y"
                style={{ borderColor: 'var(--border)' }}
              >
                {shown.map((t) => {
                  const last = lastLine(t);
                  return (
                    <li key={t.id} style={{ borderColor: 'var(--border)' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenId(t.id);
                        }}
                        className="flex w-full items-start gap-3 py-4 text-left cursor-pointer"
                      >
                        <span
                          className="mt-2 size-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor: t.unread
                              ? 'var(--accent-rose)'
                              : 'transparent',
                          }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-3">
                            <span
                              className="truncate text-[16px]"
                              style={{
                                ...ui,
                                color: 'var(--ink)',
                                fontWeight: t.unread ? 600 : 400,
                              }}
                            >
                              {t.piece ? `On “${t.piece.title}”` : t.topic}
                            </span>
                            <span
                              className="shrink-0 text-[12px] tabular-nums"
                              style={{ ...ui, color: 'var(--muted)' }}
                            >
                              {relativeTime(t.updatedAt)}
                            </span>
                          </span>
                          <span
                            className="mt-1 block text-[14px] leading-relaxed line-clamp-2"
                            style={{
                              fontFamily: 'var(--font-body)',
                              color: 'var(--ink-soft)',
                            }}
                          >
                            {last.who}: {last.text}
                          </span>
                          {t.unread ? (
                            <span className="sr-only">
                              New reply from Calum
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {pages > 1 ? (
                <nav
                  className="mt-6 flex items-center justify-between gap-3"
                  aria-label="Message pages"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPage(current - 1);
                      window.scrollTo({ top: 0 });
                    }}
                    disabled={current === 1}
                    className={`${quietBtn} gap-1 disabled:opacity-40 disabled:cursor-default`}
                    style={{
                      ...ui,
                      borderColor: 'var(--border-strong)',
                      color: 'var(--ink)',
                    }}
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" /> Newer
                  </button>
                  <span
                    className="text-[13px] tabular-nums"
                    style={{ ...ui, color: 'var(--muted)' }}
                    aria-live="polite"
                  >
                    Page {current} of {pages}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPage(current + 1);
                      window.scrollTo({ top: 0 });
                    }}
                    disabled={current === pages}
                    className={`${quietBtn} gap-1 disabled:opacity-40 disabled:cursor-default`}
                    style={{
                      ...ui,
                      borderColor: 'var(--border-strong)',
                      color: 'var(--ink)',
                    }}
                  >
                    Older <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </>
      )}
    </main>
  );
}
