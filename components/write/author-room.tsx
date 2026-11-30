'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  EyeOff,
  FileText,
  Lock,
  PenLine,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import {
  countWords,
  draftSlug,
  emptyDraft,
  isBlank,
  newDraftId,
  relativeTime,
  type AuthorDraft,
  type AuthorPost,
} from '@/lib/author-draft';
import { piecePath } from '@/lib/case-study-links';
import { DraftEditor, type PublishInfo } from './draft-editor';
import { useDrafts } from './use-drafts';

type Tab = 'write' | 'drafts' | 'library';
type LibraryFilter = 'all' | 'note' | 'poem' | 'case-study' | 'archive' | 'hidden';

interface AuthorRoomProps {
  posts: AuthorPost[];
  publishing: PublishInfo;
}

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Still up, Calum?';
  if (h < 12) return 'Good morning, Calum.';
  if (h < 18) return 'Good afternoon, Calum.';
  return 'Good evening, Calum.';
}

/** 14200 → "14.2k" so it fits a phone-width stat. */
function compact(n: number): string {
  return n >= 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : n.toLocaleString();
}

function shortDate(iso?: string): string {
  if (!iso) return 'Undated';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

function Stat({ value, label }: { value: string; label: string }): React.JSX.Element {
  return (
    <div
      className="min-w-0 rounded-xl border px-2.5 py-2 sm:px-3.5 sm:py-3"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
    >
      <p
        className="truncate text-lg sm:text-2xl tabular-nums tracking-tight"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
      >
        {value}
      </p>
      <p className="mt-0.5 truncate text-[11px] sm:text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
        {label}
      </p>
    </div>
  );
}

export function AuthorRoom({ posts, publishing }: AuthorRoomProps): React.JSX.Element {
  const router = useRouter();
  const { refresh, notify } = useAccount();
  const { drafts, ready, save, remove } = useDrafts();
  const [tab, setTab] = useState<Tab>('write');
  /** The draft open in the editor. Null until the store has loaded. */
  const [current, setCurrent] = useState<AuthorDraft | null>(null);
  const [hello, setHello] = useState('Welcome back, Calum.');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);

  // Greeting depends on the visitor's clock, so set it after hydration.
  useEffect(() => {
    setHello(greeting());
  }, []);

  // Open the most recent draft (or a fresh page) once drafts have loaded.
  useEffect(() => {
    if (!ready || current) return;
    setCurrent(drafts[0] ?? emptyDraft());
  }, [ready, current, drafts]);

  const takenSlugs = useMemo(() => posts.map((p) => p.slug), [posts]);

  const stats = useMemo(() => {
    const live = posts.filter((p) => p.visible);
    const words = posts.reduce((sum, p) => sum + p.words, 0);
    return {
      live: live.length,
      poems: live.filter((p) => p.kind === 'poem').length,
      words,
      latest: live.find((p) => p.date)?.date,
    };
  }, [posts]);

  const library = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (filter === 'hidden' && p.visible) return false;
      if (filter !== 'all' && filter !== 'hidden' && p.kind !== filter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.location ?? '').toLowerCase().includes(q)
      );
    });
  }, [posts, query, filter]);

  const openDraft = useCallback((draft: AuthorDraft): void => {
    setCurrent(draft);
    setTab('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startNew = useCallback((): void => {
    openDraft(emptyDraft());
  }, [openDraft]);

  const editPost = async (slug: string): Promise<void> => {
    const existing = drafts.find((d) => d.editingSlug === slug);
    if (existing) {
      openDraft(existing);
      return;
    }
    setLoadingSlug(slug);
    try {
      const res = await fetch(`/api/admin/posts/${encodeURIComponent(slug)}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        draft?: Omit<AuthorDraft, 'id' | 'updatedAt'>;
        error?: string;
      };
      if (!res.ok || !data.draft) {
        notify(data.error ?? 'Couldn’t open that piece.');
        return;
      }
      const draft: AuthorDraft = { ...data.draft, id: newDraftId(), updatedAt: Date.now() };
      save(draft);
      openDraft(draft);
    } catch {
      notify('Network hiccup. Try again.');
    } finally {
      setLoadingSlug(null);
    }
  };

  const deleteDraft = useCallback(
    (id: string): void => {
      remove(id);
      notify('Draft deleted');
      setCurrent(emptyDraft());
    },
    [remove, notify],
  );

  const lock = async (): Promise<void> => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    await refresh();
    router.refresh();
  };

  const savedDrafts = drafts.filter((d) => !isBlank(d));

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'write', label: 'Write' },
    { id: 'drafts', label: 'Drafts', count: savedDrafts.length },
    { id: 'library', label: 'On the site', count: posts.length },
  ];

  return (
    <main className="mx-auto w-full max-w-3xl px-4 sm:px-10 pt-6 sm:pt-12 pb-10 sm:pb-16">
      {/* Room header */}
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium" style={{ ...ui, color: 'var(--accent)' }}>
            Writing room
          </p>
          <h1
            className="mt-1 text-[1.7rem] sm:text-4xl leading-tight tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
          >
            {hello}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2 pt-1">
          <button
            type="button"
            onClick={startNew}
            aria-label="New piece"
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition-opacity hover:opacity-90 cursor-pointer"
            style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            <Plus className="size-4" />
            <span className="hidden min-[400px]:inline">New piece</span>
          </button>
          <button
            type="button"
            onClick={() => {
              void lock();
            }}
            className="inline-flex size-10 items-center justify-center rounded-full border transition-colors hover:border-[var(--border-strong)] cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
            aria-label="Lock the writing room"
            title="Lock the writing room"
          >
            <Lock className="size-4" />
          </button>
        </div>
      </div>

      {/* At a glance */}
      <div className="mb-5 sm:mb-6 grid grid-cols-4 gap-1.5 sm:gap-2">
        <Stat value={String(stats.live)} label="live" />
        <Stat value={String(stats.poems)} label="poems" />
        <Stat value={compact(stats.words)} label="words" />
        <Stat value={String(savedDrafts.length)} label="drafts" />
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Writing room"
        className="mb-5 flex gap-1 overflow-x-auto border-b [scrollbar-width:none]"
        style={{ borderColor: 'var(--border)' }}
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(t.id);
              }}
              className="relative -mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-medium transition-colors cursor-pointer"
              style={{
                ...ui,
                borderColor: active ? 'var(--accent-rose)' : 'transparent',
                color: active ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              {t.label}
              {t.count !== undefined ? (
                <span className="tabular-nums text-[12px]" style={{ color: 'var(--muted)' }}>
                  {t.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {tab === 'write' ? (
        current ? (
          <DraftEditor
            key={current.id}
            initial={current}
            publishing={publishing}
            takenSlugs={takenSlugs}
            onSave={save}
            onDelete={deleteDraft}
            notify={notify}
          />
        ) : (
          <p className="py-16 text-center text-sm" style={{ ...ui, color: 'var(--muted)' }}>
            Opening your desk…
          </p>
        )
      ) : null}

      {tab === 'drafts' ? (
        <section aria-label="Drafts">
          <p className="mb-4 text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
            Drafts save as you type, on this device only. Publish a piece to keep it for good.
          </p>
          {savedDrafts.length === 0 ? (
            <div
              className="rounded-xl border border-dashed px-5 py-12 text-center"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <p className="text-lg" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                No drafts yet.
              </p>
              <button
                type="button"
                onClick={startNew}
                className="mt-3 inline-flex items-center gap-1.5 text-sm underline underline-offset-4 cursor-pointer"
                style={{ ...ui, color: 'var(--ink-soft)' }}
              >
                Start a new piece
              </button>
            </div>
          ) : (
            <ul className="divide-y rounded-xl border" style={{ borderColor: 'var(--border)' }}>
              {savedDrafts.map((d) => {
                const words = countWords(d.body);
                const active = current?.id === d.id;
                return (
                  <li key={d.id} style={{ borderColor: 'var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        openDraft(d);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--surface)] cursor-pointer"
                    >
                      <PenLine
                        className="mt-1 size-4 shrink-0"
                        style={{ color: active ? 'var(--accent-rose)' : 'var(--muted)' }}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-[17px]"
                          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                        >
                          {d.title.trim() || 'Untitled'}
                        </span>
                        <span className="mt-0.5 block text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                          {d.editingSlug
                            ? `Editing ${piecePath(d.kind, d.editingSlug)}`
                            : `New · ${piecePath(d.kind, draftSlug(d))}`}{' '}
                          ·{' '}
                          {words.toLocaleString()} words · {relativeTime(d.updatedAt)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      {tab === 'library' ? (
        <section aria-label="Pieces on the site">
          <div className="mb-3 flex items-center gap-2 rounded-full border px-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
            <Search className="size-4 shrink-0" style={{ color: 'var(--muted)' }} />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
              }}
              placeholder="Search titles, places…"
              className="w-full bg-transparent py-2.5 text-base sm:text-sm outline-none"
              style={{ ...ui, color: 'var(--ink)' }}
              aria-label="Search pieces"
            />
          </div>

          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 [scrollbar-width:none]">
            {(
              [
                ['all', 'All'],
                ['note', 'Notes'],
                ['poem', 'Poems'],
                ['case-study', 'Case studies'],
                ['archive', 'Archive'],
                ['hidden', 'Hidden'],
              ] as [LibraryFilter, string][]
            ).map(([id, label]) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setFilter(id);
                  }}
                  aria-pressed={active}
                  className="shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors cursor-pointer"
                  style={{
                    ...ui,
                    borderColor: active ? 'var(--ink)' : 'var(--border)',
                    backgroundColor: active ? 'var(--ink)' : 'transparent',
                    color: active ? 'var(--bg)' : 'var(--ink-soft)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {stats.latest ? (
            <p className="mb-3 text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
              Latest piece: {shortDate(stats.latest)} · {library.length} shown
            </p>
          ) : null}

          {library.length === 0 ? (
            <p className="py-12 text-center text-sm" style={{ ...ui, color: 'var(--muted)' }}>
              Nothing matches that.
            </p>
          ) : (
            <ul className="divide-y rounded-xl border" style={{ borderColor: 'var(--border)' }}>
              {library.map((p) => (
                <li key={p.slug} className="flex items-center gap-2 sm:gap-3 py-3 pl-4 pr-2 sm:pr-4" style={{ borderColor: 'var(--border)' }}>
                  <FileText className="hidden sm:block size-4 shrink-0" style={{ color: 'var(--muted)' }} />
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[16px] leading-snug line-clamp-2"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                    >
                      {p.title}
                      {p.featured ? (
                        <Star className="ml-1.5 inline size-3.5 align-[-2px]" style={{ color: 'var(--accent-amber)' }} aria-label="Featured" />
                      ) : null}
                      {p.visible ? null : (
                        <EyeOff className="ml-1.5 inline size-3.5 align-[-2px]" style={{ color: 'var(--muted)' }} aria-label="Hidden" />
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                      {shortDate(p.date)} · {p.kind === 'case-study' ? 'case study' : p.kind} · {p.lang === 'bilingual' ? 'VI/EN' : p.lang.toUpperCase()} · {p.minutes} min
                    </p>
                  </div>
                  {p.visible ? (
                    <Link
                      href={piecePath(p.kind, p.slug)}
                      target="_blank"
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)]"
                      style={{ color: 'var(--muted)' }}
                      aria-label={`Open “${p.title}” on the site`}
                      title="Open on the site"
                    >
                      <ArrowUpRight className="size-4" />
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      void editPost(p.slug);
                    }}
                    disabled={loadingSlug !== null}
                    aria-label={`Edit “${p.title}”`}
                    className="inline-flex size-10 sm:size-auto sm:h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border sm:px-3.5 text-[13px] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50 cursor-pointer"
                    style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                  >
                    <PenLine className={`size-3.5 ${loadingSlug === p.slug ? 'animate-pulse' : ''}`} />
                    <span className="hidden sm:inline">{loadingSlug === p.slug ? 'Opening…' : 'Edit'}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </main>
  );
}
