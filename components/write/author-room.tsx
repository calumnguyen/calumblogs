'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  PenLine,
  Plus,
  Search,
  Star,
  Trash2,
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
import { orderPieces, type PieceSettings } from '@/lib/piece-order';
import { latestByDate } from '@/lib/writings';
import { DraftEditor, type PublishInfo } from './draft-editor';
import { useDrafts } from './use-drafts';
import { Modal } from './author-modal';
import { AuthorHeading, AuthorShell, primaryAction } from './author-shell';

type Tab = 'write' | 'drafts' | 'library';
const TABS: Tab[] = ['write', 'drafts', 'library'];
type LibraryFilter = 'all' | 'featured' | 'note' | 'poem' | 'case-study' | 'crush' | 'archive' | 'hidden';

interface AuthorRoomProps {
  posts: AuthorPost[];
  publishing: PublishInfo;
  /** Featured / hidden / order switches as they are on the site now. */
  settings: PieceSettings;
  /** False when there's nowhere to save the switches (no Redis in production). */
  switchesAvailable: boolean;
}

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };
const pill =
  'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12.5px] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
const arrowBtn =
  'inline-flex h-9 w-10 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-elevated)] hover:text-[var(--ink)] disabled:pointer-events-none disabled:opacity-25 cursor-pointer';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Still up, Calum?';
  if (h < 12) return 'Good morning, Calum.';
  if (h < 18) return 'Good afternoon, Calum.';
  return 'Good evening, Calum.';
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

/** The writing part of the author room: write, drafts, and pieces on the site. */
export function AuthorRoom({ posts, publishing, settings, switchesAvailable }: AuthorRoomProps): React.JSX.Element {
  const { notify } = useAccount();
  const { drafts, ready, save, remove } = useDrafts();
  const [tab, setTab] = useState<Tab>('write');
  /** The draft open in the editor. Null until the store has loaded. */
  const [current, setCurrent] = useState<AuthorDraft | null>(null);
  const [hello, setHello] = useState('Welcome back, Calum.');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);
  const [switches, setSwitches] = useState<PieceSettings>(settings);
  // Deleting: the piece being asked about, and pieces already deleted this visit.
  const [deleting, setDeleting] = useState<AuthorPost | null>(null);
  const [removing, setRemoving] = useState(false);
  const [gone, setGone] = useState<ReadonlySet<string>>(() => new Set());

  // Greeting depends on the visitor's clock, so set it after hydration.
  // A link like /write?tab=drafts opens straight on that tab.
  useEffect(() => {
    setHello(greeting());
    const wanted = new URLSearchParams(window.location.search).get('tab');
    const match = TABS.find((t) => t === wanted);
    if (match) setTab(match);
  }, []);

  // Open the most recent draft (or a fresh page) once drafts have loaded.
  useEffect(() => {
    if (!ready || current) return;
    setCurrent(drafts[0] ?? emptyDraft());
  }, [ready, current, drafts]);

  const takenSlugs = useMemo(() => posts.map((p) => p.slug), [posts]);

  /** Every piece with the switches applied, in the order the site shows them. */
  const pieces = useMemo(
    () =>
      orderPieces(
        posts
          .filter((p) => !gone.has(p.slug))
          .map((p) => {
          const hidden = switches.hidden[p.slug];
          return {
            ...p,
            visible: hidden === undefined ? p.visible : !hidden,
            featured: switches.featured[p.slug] ?? p.featured,
          };
        }),
        switches,
      ),
    [posts, gone, switches],
  );

  const stats = useMemo(() => {
    const live = pieces.filter((p) => p.visible);
    return { live: live.length, latest: latestByDate(live)?.date };
  }, [pieces]);

  const library = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pieces.filter((p) => {
      if (filter === 'hidden' && p.visible) return false;
      if (filter === 'featured' && !p.featured) return false;
      if (filter !== 'all' && filter !== 'hidden' && filter !== 'featured' && p.kind !== filter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.location ?? '').toLowerCase().includes(q)
      );
    });
  }, [pieces, query, filter]);

  /** Saves one switch; shows it at once and puts it back if saving fails. */
  const saveSwitch = async (
    body: Record<string, unknown>,
    next: PieceSettings,
    done?: string,
  ): Promise<void> => {
    const before = switches;
    setSwitches(next);
    try {
      const res = await fetch('/api/admin/pieces', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSwitches(before);
        notify(data.error ?? 'Couldn’t save that. Try again.');
      } else if (done) {
        notify(done);
      }
    } catch {
      setSwitches(before);
      notify('Network hiccup. Try again.');
    }
  };

  const toggleFeatured = (p: AuthorPost): void => {
    const value = !p.featured;
    void saveSwitch(
      { slug: p.slug, featured: value },
      { ...switches, featured: { ...switches.featured, [p.slug]: value } },
      value ? `“${p.title}” is featured` : `“${p.title}” is no longer featured`,
    );
  };

  const toggleVisible = (p: AuthorPost): void => {
    const value = !p.visible;
    void saveSwitch(
      { slug: p.slug, visible: value },
      { ...switches, hidden: { ...switches.hidden, [p.slug]: !value } },
      value ? `“${p.title}” is on the site` : `“${p.title}” is hidden from the site`,
    );
  };

  /** Crush letters go at once; a site piece's file is removed through GitHub. */
  const deletePiece = async (p: AuthorPost): Promise<void> => {
    setRemoving(true);
    const slug = encodeURIComponent(p.slug);
    try {
      const res = await fetch(p.kind === 'crush' ? `/api/admin/crush/pieces?slug=${slug}` : `/api/admin/publish?slug=${slug}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error ?? 'Couldn’t delete that. Try again.');
        return;
      }
      setGone((before) => new Set(before).add(p.slug));
      setDeleting(null);
      notify(p.kind === 'crush' ? `Deleted “${p.title}”` : `Deleted “${p.title}”. The site catches up in a minute or two.`);
    } catch {
      notify('Network hiccup. Try again.');
    } finally {
      setRemoving(false);
    }
  };

  // Arrows swap a piece with its neighbour in the list you're looking at.
  // Featured pieces always sit on top, so a piece can't cross that line.
  const canReorder = switchesAvailable && query.trim() === '';
  const neighbour = (index: number, direction: 'up' | 'down'): AuthorPost | undefined => {
    const here = library[index];
    const there = library[direction === 'up' ? index - 1 : index + 1];
    return here && there && here.featured === there.featured ? there : undefined;
  };
  const move = (index: number, direction: 'up' | 'down'): void => {
    const here = library[index];
    const there = neighbour(index, direction);
    if (!here || !there) return;
    const order = pieces.map((p) => p.slug);
    const a = order.indexOf(here.slug);
    const b = order.indexOf(there.slug);
    order[a] = there.slug;
    order[b] = here.slug;
    void saveSwitch({ order }, { ...switches, order });
  };

  const openDraft = useCallback((draft: AuthorDraft): void => {
    setCurrent(draft);
    setTab('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // A blank page is already open? Just go back to it.
  const startNew = useCallback((): void => {
    openDraft(current && isBlank(current) ? current : emptyDraft());
  }, [openDraft, current]);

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

  // Links from elsewhere in the author room: /write?edit=<slug> opens a piece,
  // /write?new=crush starts a blank "For crush" piece.
  const handledLink = useRef(false);
  useEffect(() => {
    if (!ready || handledLink.current) return;
    handledLink.current = true;
    const url = new URL(window.location.href);
    const edit = url.searchParams.get('edit');
    const fresh = url.searchParams.get('new');
    if (!edit && !fresh) return;
    url.searchParams.delete('edit');
    url.searchParams.delete('new');
    window.history.replaceState(window.history.state, '', url.toString());
    if (edit) void editPost(edit);
    else if (fresh === 'crush') openDraft({ ...emptyDraft(), kind: 'crush' });
    // Runs once, when drafts are ready; editPost changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const deleteDraft = useCallback(
    (id: string): void => {
      remove(id);
      notify('Draft deleted');
      setCurrent(emptyDraft());
    },
    [remove, notify],
  );

  const savedDrafts = drafts.filter((d) => !isBlank(d));

  const tabs: { id: Tab; label: string; count?: number; alert?: boolean }[] = [
    { id: 'write', label: 'Write' },
    { id: 'drafts', label: 'Drafts', count: savedDrafts.length },
    { id: 'library', label: 'Pieces', count: stats.live },
  ];

  return (
    <AuthorShell section="writing">
      <AuthorHeading
        eyebrow="Writing"
        title={hello}
        action={
          <button
            type="button"
            onClick={startNew}
            className={primaryAction}
            style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            <Plus className="size-4" aria-hidden="true" />
            New piece
          </button>
        }
      />

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Writing room"
        onKeyDown={(e) => {
          // Arrow keys move between tabs (ARIA tabs pattern).
          const i = TABS.indexOf(tab);
          const next =
            e.key === 'ArrowRight'
              ? TABS[(i + 1) % TABS.length]
              : e.key === 'ArrowLeft'
                ? TABS[(i - 1 + TABS.length) % TABS.length]
                : e.key === 'Home'
                  ? TABS[0]
                  : e.key === 'End'
                    ? TABS[TABS.length - 1]
                    : undefined;
          if (!next) return;
          e.preventDefault();
          setTab(next);
          document.getElementById(`room-tab-${next}`)?.focus();
        }}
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
              id={`room-tab-${t.id}`}
              aria-selected={active}
              aria-controls="room-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => {
                setTab(t.id);
              }}
              className="relative -mb-px inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-medium transition-colors cursor-pointer"
              style={{
                ...ui,
                borderColor: active ? 'var(--accent-rose)' : 'transparent',
                color: active ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              {t.label}
              {t.count !== undefined ? (
                <span
                  className={
                    t.alert
                      ? 'min-w-5 rounded-full px-1.5 text-center text-[11px] leading-5 tabular-nums'
                      : 'tabular-nums text-[12px]'
                  }
                  style={
                    t.alert
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--accent-rose) 22%, transparent)',
                          color: 'var(--ink)',
                        }
                      : { color: 'var(--muted)' }
                  }
                >
                  {t.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="room-panel" aria-labelledby={`room-tab-${tab}`}>
      {tab === 'write' ? (
        current ? (
          <DraftEditor
            key={current.id}
            initial={current}
            publishing={publishing}
            takenSlugs={takenSlugs}
            onSave={save}
            onDelete={deleteDraft}
            onCancelEdit={() => { setCurrent(emptyDraft()); setTab('library'); }}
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
                ['featured', 'Featured'],
                ['note', 'Notes'],
                ['poem', 'Poems'],
                ['case-study', 'Case studies'],
                ['crush', 'For crush'],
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

          <p className="mb-3 text-[12px] leading-relaxed" style={{ ...ui, color: 'var(--muted)' }}>
            {switchesAvailable
              ? 'Feature, hide and order change the site right away. Featured pieces stay on top.'
              : 'Connect Redis to feature, hide and order pieces from here.'}
            {stats.latest ? ` Latest: ${shortDate(stats.latest)}.` : ''}
            {query.trim() ? ' Clear the search to reorder.' : ''}
          </p>

          {library.length === 0 ? (
            <p className="py-12 text-center text-sm" style={{ ...ui, color: 'var(--muted)' }}>
              Nothing matches that.
            </p>
          ) : (
            <ol className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
              {library.map((p, index) => (
                <li key={p.slug} className="flex gap-2 py-3" style={{ borderColor: 'var(--border)' }}>
                  {canReorder ? (
                    <div className="-ml-2 flex shrink-0 flex-col" style={{ color: 'var(--muted)' }}>
                      <button
                        type="button"
                        onClick={() => {
                          move(index, 'up');
                        }}
                        disabled={!neighbour(index, 'up')}
                        className={arrowBtn}
                        aria-label={`Move “${p.title}” up`}
                      >
                        <ChevronUp className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          move(index, 'down');
                        }}
                        disabled={!neighbour(index, 'down')}
                        className={arrowBtn}
                        aria-label={`Move “${p.title}” down`}
                      >
                        <ChevronDown className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[16px] leading-snug line-clamp-2"
                      style={{
                        fontFamily: 'var(--font-display)',
                        color: p.visible ? 'var(--ink)' : 'var(--muted)',
                      }}
                    >
                      {p.title}
                    </p>
                    <p className="mt-0.5 truncate text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
                      {shortDate(p.date)} · {p.kind === 'case-study' ? 'case study' : p.kind === 'crush' ? 'for crush' : p.kind} · {p.lang === 'bilingual' ? 'VI/EN' : p.lang.toUpperCase()} · {p.minutes} min
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5" style={ui}>
                      <button
                        type="button"
                        onClick={() => {
                          toggleFeatured(p);
                        }}
                        disabled={!switchesAvailable}
                        aria-pressed={p.featured}
                        aria-label={`Featured: “${p.title}”`}
                        className={pill}
                        style={
                          p.featured
                            ? {
                                borderColor: 'var(--accent-amber)',
                                backgroundColor: 'color-mix(in srgb, var(--accent-amber) 16%, transparent)',
                                color: 'var(--ink)',
                              }
                            : { borderColor: 'var(--border)', color: 'var(--ink-soft)' }
                        }
                      >
                        <Star
                          className="size-3.5"
                          style={{ color: p.featured ? 'var(--accent-amber)' : undefined }}
                          fill={p.featured ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        {p.featured ? 'Featured' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          toggleVisible(p);
                        }}
                        disabled={!switchesAvailable}
                        aria-pressed={p.visible}
                        aria-label={`Visible on the site: “${p.title}”`}
                        className={pill}
                        style={
                          p.visible
                            ? { borderColor: 'var(--border)', color: 'var(--ink-soft)' }
                            : {
                                borderColor: 'var(--border-strong)',
                                backgroundColor: 'color-mix(in srgb, var(--ink) 8%, transparent)',
                                color: 'var(--ink)',
                              }
                        }
                      >
                        {p.visible ? (
                          <Eye className="size-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="size-3.5" aria-hidden="true" />
                        )}
                        {p.visible ? 'Visible' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void editPost(p.slug);
                        }}
                        disabled={loadingSlug !== null}
                        aria-label={`Edit “${p.title}”`}
                        className={pill}
                        style={{ borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                      >
                        <PenLine className={`size-3.5 ${loadingSlug === p.slug ? 'animate-pulse' : ''}`} aria-hidden="true" />
                        {loadingSlug === p.slug ? 'Opening…' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleting(p);
                        }}
                        aria-label={`Delete “${p.title}”`}
                        className={pill}
                        style={{ borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </button>
                      {p.visible ? (
                        <Link
                          href={piecePath(p.kind, p.slug)}
                          target="_blank"
                          className={pill}
                          style={{ borderColor: 'transparent', color: 'var(--muted)' }}
                          aria-label={`View “${p.title}” on the site`}
                        >
                          View
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      ) : null}
      </div>
      {deleting ? (
        <Modal
          labelledBy="piece-delete-title"
          onClose={() => {
            setDeleting(null);
          }}
        >
          <h2 id="piece-delete-title" className="pr-10 text-xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            Delete “{deleting.title}”?
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ ...ui, color: 'var(--muted)' }}>
            {deleting.kind === 'crush'
              ? 'It disappears from their corner right away. This can’t be undone.'
              : publishing.configured
                ? 'It comes off the site right away and is gone after the next rebuild. Its file stays in GitHub’s history if you ever want it back.'
                : 'Deleting a site piece removes its file from GitHub, which isn’t connected yet. Hiding it takes it off the site right now.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-2" style={ui}>
            <button
              type="button"
              onClick={() => {
                setDeleting(null);
              }}
              className="h-10 rounded-full px-4 text-[13px] cursor-pointer"
              style={{ color: 'var(--ink-soft)' }}
            >
              Keep it
            </button>
            {deleting.kind !== 'crush' && !publishing.configured ? (
              deleting.visible && switchesAvailable ? (
                <button
                  type="button"
                  onClick={() => {
                    toggleVisible(deleting);
                    setDeleting(null);
                  }}
                  className={primaryAction}
                  style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                >
                  <EyeOff className="size-4" aria-hidden="true" /> Hide it instead
                </button>
              ) : null
            ) : (
              <button
                type="button"
                disabled={removing}
                onClick={() => {
                  void deletePiece(deleting);
                }}
                className={primaryAction}
                style={{ backgroundColor: '#c2410c', color: '#fff' }}
              >
                <Trash2 className="size-4" aria-hidden="true" /> {removing ? 'Deleting…' : 'Delete'}
              </button>
            )}
          </div>
        </Modal>
      ) : null}
    </AuthorShell>
  );
}
