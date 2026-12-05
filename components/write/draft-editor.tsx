'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  PenLine,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { FormatToolbar } from './format-toolbar';
import { MarkdownPreview } from './markdown-preview';
import {
  SLUG_PATTERN,
  buildMdx,
  cleanSlugInput,
  countWords,
  draftDescription,
  draftSlug,
  isBlank,
  readingMinutes,
  relativeTime,
  slugify,
  type AuthorDraft,
  type DraftKind,
  type DraftLang,
} from '@/lib/author-draft';
import { piecePath } from '@/lib/case-study-links';
import { useDialogFocus } from '@/lib/use-dialog-focus';

export interface PublishInfo {
  configured: boolean;
  repo: string;
  branch: string;
}

interface DraftEditorProps {
  initial: AuthorDraft;
  publishing: PublishInfo;
  /** Slugs already on the site, to warn before a clash. */
  takenSlugs: string[];
  onSave: (draft: AuthorDraft) => void;
  onDelete: (id: string) => void;
  onCancelEdit: () => void;
  notify: (message: string) => void;
}

const KIND_LABEL: Record<DraftKind, string> = {
  note: 'Note',
  poem: 'Poem',
  essay: 'Essay',
  archive: 'Archive',
  'case-study': 'Case study',
  crush: 'For crush',
};

const LANG_LABEL: Record<DraftLang, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
  bilingual: 'Song ngữ (VI/EN)',
};

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };

const fieldClass =
  'w-full rounded-lg border px-3 py-2.5 text-base sm:text-sm outline-none transition-colors focus:border-[var(--border-strong)]';
const fieldStyle: React.CSSProperties = {
  ...ui,
  backgroundColor: 'var(--bg)',
  borderColor: 'var(--border)',
  color: 'var(--ink)',
};

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: React.ReactNode; title?: string }[];
  onChange: (next: T) => void;
  label: string;
}): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border p-0.5"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            title={opt.title}
            aria-label={opt.title}
            onClick={() => {
              onChange(opt.id);
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 sm:py-1.5 text-[13px] sm:text-xs font-medium transition-colors cursor-pointer"
            style={{
              ...ui,
              backgroundColor: active ? 'var(--ink)' : 'transparent',
              color: active ? 'var(--bg)' : 'var(--muted)',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint: string;
}): React.JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        onChange(!checked);
      }}
      className="flex w-full items-center justify-between gap-4 py-1 text-left cursor-pointer"
    >
      <span>
        <span className="block text-sm" style={{ ...ui, color: 'var(--ink)' }}>
          {label}
        </span>
        <span className="block text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
          {hint}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full transition-colors"
        style={{ backgroundColor: checked ? 'var(--accent)' : 'var(--border-strong)' }}
      >
        <span
          className="absolute top-0.5 size-5 rounded-full transition-transform"
          style={{
            backgroundColor: 'var(--bg)',
            transform: checked ? 'translateX(18px)' : 'translateX(2px)',
          }}
        />
      </span>
    </button>
  );
}

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor: string }): React.JSX.Element {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-[12px] font-medium"
      style={{ ...ui, color: 'var(--muted)' }}
    >
      {children}
    </label>
  );
}

/** "/blogs/mot-dem-o-pasadena", allowed to wrap only after a slash or dash. */
function BreakablePath({ path }: { path: string }): React.JSX.Element {
  const parts = path.split(/(?<=[-/])/);
  return (
    <>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 ? <wbr /> : null}
        </React.Fragment>
      ))}
    </>
  );
}

type PublishState =
  | { phase: 'idle' }
  | { phase: 'sending' }
  | { phase: 'done'; commitUrl: string | null; updated: boolean }
  | { phase: 'error'; message: string };

export function DraftEditor({
  initial,
  publishing,
  takenSlugs,
  onSave,
  onDelete,
  onCancelEdit,
  notify,
}: DraftEditorProps): React.JSX.Element {
  const [draft, setDraft] = useState<AuthorDraft>(initial);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [publish, setPublish] = useState<PublishState>({ phase: 'idle' });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(isBlank(initial) ? null : initial.updatedAt);
  const [, forceTick] = useState(0);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const closeSheet = useCallback((): void => {
    setSheet(false);
  }, []);
  const sheetRef = useDialogFocus<HTMLDivElement>(sheet, closeSheet);
  const latest = useRef(draft);

  // Autosave, a beat after the last keystroke. Blank drafts aren't kept.
  useEffect(() => {
    latest.current = draft;
    if (isBlank(draft)) return;
    const t = window.setTimeout(() => {
      onSave(draft);
      setSavedAt(draft.updatedAt);
    }, 500);
    return () => {
      window.clearTimeout(t);
    };
  }, [draft, onSave]);

  // Keep "saved 2 min ago" honest.
  useEffect(() => {
    const id = window.setInterval(() => {
      forceTick((n) => n + 1);
    }, 30_000);
    return () => {
      window.clearInterval(id);
    };
  }, []);

  // The writing area grows with the text instead of scrolling inside itself.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${String(Math.max(el.scrollHeight, 280))}px`;
  }, [draft.body, mode]);

  const update = useCallback((patch: Partial<AuthorDraft>): void => {
    setDraft((d) => ({ ...d, ...patch, updatedAt: Date.now() }));
    setPublish({ phase: 'idle' });
  }, []);

  // ⌘/Ctrl+S saves right away.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isBlank(latest.current)) return;
        onSave(latest.current);
        setSavedAt(Date.now());
        notify('Draft saved on this device');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [onSave, notify]);

  const words = countWords(draft.body);
  const slug = draftSlug(draft);
  const mdx = useMemo(() => buildMdx(draft), [draft]);
  const isPoem = draft.kind === 'poem';
  const centered = isPoem && draft.align === 'center';
  const slugClash = !draft.editingSlug && takenSlugs.includes(slug);

  const problems: string[] = [];
  if (!draft.title.trim()) problems.push('Add a title.');
  if (!draft.body.trim()) problems.push('Write something first.');
  if (!SLUG_PATTERN.test(slug)) problems.push('The URL name can only use a–z, 0–9 and dashes.');
  if (slugClash) problems.push(`“${slug}” is already on the site. Change the URL name in Details.`);

  const kindOptions = (['note', 'poem', 'case-study', 'crush'] as DraftKind[]).concat(
    ['note', 'poem', 'case-study', 'crush'].includes(draft.kind) ? [] : [draft.kind],
  );
  // "For crush" pieces go to private storage, not the repo.
  const isCrush = draft.kind === 'crush';
  const canPublish = isCrush || publishing.configured;
  const address = piecePath(draft.kind, slug);


  const download = (): void => {
    const blob = new Blob([mdx], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.mdx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(mdx);
      notify('MDX copied');
    } catch {
      notify('Couldn’t copy. Use Download instead.');
    }
  };

  const sendToSite = async (): Promise<void> => {
    if (problems.length > 0 || publish.phase === 'sending') return;
    setPublish({ phase: 'sending' });
    try {
      const res = isCrush
        ? await fetch('/api/admin/crush/pieces', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              piece: {
                slug,
                title: draft.title,
                body: draft.body,
                description: draftDescription(draft),
                date: draft.date,
                location: draft.location,
                lang: draft.lang,
                align: draft.align,
                featured: draft.featured,
                visible: draft.visible,
              },
              overwrite: Boolean(draft.editingSlug),
            }),
          })
        : await fetch('/api/admin/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug, mdx, overwrite: Boolean(draft.editingSlug) }),
          });
      const data = (await res.json()) as {
        error?: string;
        commitUrl?: string | null;
        updated?: boolean;
      };
      if (!res.ok) {
        setPublish({ phase: 'error', message: data.error ?? 'Publishing failed.' });
        return;
      }
      // From now on this draft edits the live piece.
      const next = { ...latest.current, editingSlug: slug, updatedAt: Date.now() };
      setDraft(next);
      onSave(next);
      setPublish({ phase: 'done', commitUrl: data.commitUrl ?? null, updated: Boolean(data.updated) });
    } catch {
      setPublish({ phase: 'error', message: 'Network hiccup. Try again.' });
    }
  };

  const summary = [
    KIND_LABEL[draft.kind],
    LANG_LABEL[draft.lang],
    draft.location.trim() || null,
    draft.visible ? null : 'Hidden',
    draft.featured ? 'Featured' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="pb-28 sm:pb-0">
      {/* Status line */}
      <div
        className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[12px]"
        style={{ ...ui, color: 'var(--muted)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          {draft.editingSlug ? (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Editing a live piece
            </span>
          ) : null}
          <span>
            {savedAt ? `Saved on this device · ${relativeTime(savedAt)}` : 'Not saved yet'}
          </span>
        </span>
        <span className="tabular-nums">
          {words.toLocaleString()} words · {readingMinutes(words)} min read
        </span>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="Kind"
          value={draft.kind}
          options={kindOptions.map((k) => ({ id: k, label: KIND_LABEL[k] }))}
          onChange={(k) => {
            update({ kind: k });
          }}
        />
        <div className="flex items-center gap-2">
          {isPoem ? (
            <Segmented
              label="Alignment"
              value={draft.align}
              options={[
                { id: 'left', label: <AlignLeft className="size-3.5" />, title: 'Align left' },
                { id: 'center', label: <AlignCenter className="size-3.5" />, title: 'Center' },
              ]}
              onChange={(a) => {
                update({ align: a });
              }}
            />
          ) : null}
          <Segmented
            label="Mode"
            value={mode}
            options={[
              {
                id: 'write',
                label: (
                  <>
                    <PenLine className="size-3.5" />
                    <span className="hidden min-[380px]:inline">Write</span>
                  </>
                ),
                title: 'Write',
              },
              {
                id: 'preview',
                label: (
                  <>
                    <Eye className="size-3.5" />
                    <span className="hidden min-[380px]:inline">Preview</span>
                  </>
                ),
                title: 'Preview',
              },
            ]}
            onChange={setMode}
          />
        </div>
      </div>

      {/* Details */}
      <div
        className="mb-4 rounded-xl border"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={() => {
            setDetailsOpen((v) => !v);
          }}
          aria-expanded={detailsOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium" style={{ ...ui, color: 'var(--ink)' }}>
              Details
            </span>
            <span className="block truncate text-[12px]" style={{ ...ui, color: 'var(--muted)' }}>
              {summary} · {address}
            </span>
          </span>
          <ChevronDown
            className="size-4 shrink-0 transition-transform"
            style={{ color: 'var(--muted)', transform: detailsOpen ? 'rotate(180deg)' : undefined }}
          />
        </button>

        {detailsOpen ? (
          <div className="grid gap-4 border-t px-4 py-4 sm:grid-cols-2" style={{ borderColor: 'var(--border)' }}>
            <div>
              <Label htmlFor="draft-location">Dateline</Label>
              <input
                id="draft-location"
                value={draft.location}
                onChange={(e) => {
                  update({ location: e.target.value });
                }}
                placeholder="Pasadena, 2026"
                className={fieldClass}
                style={fieldStyle}
              />
            </div>
            <div>
              <Label htmlFor="draft-date">Date</Label>
              <input
                id="draft-date"
                type="date"
                value={draft.date}
                onChange={(e) => {
                  update({ date: e.target.value });
                }}
                className={fieldClass}
                style={fieldStyle}
              />
            </div>
            <div>
              <Label htmlFor="draft-lang">Language</Label>
              <select
                id="draft-lang"
                value={draft.lang}
                onChange={(e) => {
                  update({ lang: e.target.value as DraftLang });
                }}
                className={`${fieldClass} cursor-pointer`}
                style={fieldStyle}
              >
                {(Object.keys(LANG_LABEL) as DraftLang[]).map((l) => (
                  <option key={l} value={l}>
                    {LANG_LABEL[l]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="draft-slug">URL name</Label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-sm" style={{ ...ui, color: 'var(--muted)' }}>
                  {address.slice(0, address.lastIndexOf('/') + 1)}
                </span>
                <input
                  id="draft-slug"
                  value={draft.editingSlug ?? draft.slug}
                  disabled={Boolean(draft.editingSlug)}
                  onChange={(e) => {
                    update({ slug: cleanSlugInput(e.target.value) });
                  }}
                  placeholder={slugify(draft.title) || 'untitled'}
                  className={`${fieldClass} disabled:opacity-60`}
                  style={{ ...fieldStyle, borderColor: slugClash ? 'var(--accent-rose)' : 'var(--border)' }}
                  title={draft.editingSlug ? 'A live piece keeps its address' : undefined}
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="draft-description">Short description</Label>
              <input
                id="draft-description"
                value={draft.description}
                onChange={(e) => {
                  update({ description: e.target.value });
                }}
                placeholder={draftDescription({ ...draft, description: '' }) || 'Used in previews and search results'}
                className={fieldClass}
                style={fieldStyle}
              />
            </div>
            <Toggle
              checked={draft.visible}
              onChange={(v) => {
                update({ visible: v });
              }}
              label="Visible on the site"
              hint={draft.visible ? 'Listed in the reading room' : 'Kept off the site for now'}
            />
            <Toggle
              checked={draft.featured}
              onChange={(v) => {
                update({ featured: v });
              }}
              label="Featured"
              hint="Pinned to the top of its list, with a Featured mark"
            />
          </div>
        ) : null}
      </div>

      {/* Canvas */}
      <div
        className="rounded-xl border px-5 py-6 sm:p-10"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {mode === 'write' ? (
          <div className="space-y-5">
            <FormatToolbar area={bodyRef} />
            <input
              value={draft.title}
              onChange={(e) => {
                update({ title: e.target.value });
              }}
              placeholder="Title"
              className="w-full bg-transparent text-[1.75rem] sm:text-4xl leading-tight font-normal tracking-tight outline-none placeholder:opacity-40"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--ink)',
                textAlign: centered ? 'center' : 'left',
              }}
              aria-label="Title"
            />
            <textarea
              ref={bodyRef}
              value={draft.body}
              onChange={(e) => {
                update({ body: e.target.value });
              }}
              placeholder={isPoem ? 'One line per verse. A blank line starts a new stanza.' : 'Start writing…'}
              className="block w-full resize-none overflow-hidden bg-transparent text-[17px] sm:text-lg leading-[1.85] outline-none placeholder:opacity-40"
              style={{
                fontFamily: 'var(--font-body)',
                color: 'var(--ink-soft)',
                textAlign: centered ? 'center' : 'left',
              }}
              aria-label="Body"
            />
          </div>
        ) : (
          <article className={centered ? 'text-center' : 'text-left'}>
            <p
              className={`mb-4 flex flex-wrap items-center gap-2 text-xs font-medium ${centered ? 'justify-center' : ''}`}
              style={{ ...ui, color: 'var(--muted)' }}
            >
              <span style={{ color: isPoem ? 'var(--accent-rose)' : 'var(--accent)' }}>
                {KIND_LABEL[draft.kind]}
              </span>
              {draft.location.trim() ? (
                <>
                  <span>·</span>
                  <span>{draft.location}</span>
                </>
              ) : null}
              <span>·</span>
              <span>{readingMinutes(words)} min read</span>
            </p>
            <h2
              className="mb-8 text-3xl sm:text-5xl font-normal tracking-tight leading-[1.14]"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              {draft.title || 'Untitled'}
            </h2>
            <div className={isPoem ? 'poem-body' : 'prose-editorial'}>
              {draft.body.trim() ? (
                <MarkdownPreview source={draft.body} />
              ) : (
                <p style={{ color: 'var(--muted)' }}>Nothing written yet.</p>
              )}
            </div>
          </article>
        )}
      </div>

      {/* Actions: pinned to the thumb on phones, inline on larger screens */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t px-4 pt-3 sm:static sm:mt-5 sm:border-0 sm:p-0"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderColor: 'var(--border)',
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        }}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none">
          {confirmDelete ? (
            <div className="flex flex-1 items-center gap-2 text-sm" style={ui}>
              <span style={{ color: 'var(--ink-soft)' }}>
                {draft.editingSlug ? 'Discard this draft? The live piece stays.' : 'Delete this draft?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onDelete(draft.id);
                }}
                className="rounded-full px-3 py-2 text-[13px] font-medium cursor-pointer"
                style={{ border: '1px solid var(--accent-rose)', color: 'var(--ink)' }}
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                }}
                className="rounded-full px-3 py-2 text-[13px] cursor-pointer"
                style={{ color: 'var(--muted)' }}
              >
                Keep
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(true);
                }}
                disabled={isBlank(draft)}
                className="inline-flex size-11 sm:size-10 shrink-0 items-center justify-center rounded-full border transition-colors enabled:hover:border-[var(--border-strong)] disabled:opacity-40 cursor-pointer"
                style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
                aria-label={draft.editingSlug ? 'Discard draft' : 'Delete draft'}
                title={draft.editingSlug ? 'Discard draft (the live piece stays)' : 'Delete draft'}
              >
                <Trash2 className="size-4" />
              </button>
              {draft.editingSlug ? (
                <button type="button" onClick={onCancelEdit} className="shrink-0 rounded-full border border-[var(--border)] px-3 py-2 text-sm cursor-pointer" title="Return to Pieces. Your draft stays saved.">
                  Cancel edit
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setSheet(true);
                  setPublish({ phase: 'idle' });
                }}
                disabled={isBlank(draft)}
                className="ml-auto inline-flex h-11 sm:h-10 flex-1 sm:flex-none items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
              >
                <Send className="size-4" />
                {draft.editingSlug ? 'Update on site' : 'Publish'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Publish sheet */}
      {sheet ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-title"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 cursor-default"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}
            onClick={closeSheet}
          />
          <div
            ref={sheetRef}
            className="relative max-h-[calc(100svh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border p-6 space-y-5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)' }}
          >
            <button
              type="button"
              onClick={() => {
                setSheet(false);
              }}
              className="absolute right-3 top-3 rounded-full p-2 cursor-pointer hover:bg-[var(--surface-elevated)]"
              style={{ color: 'var(--muted)' }}
              aria-label="Close"
            >
              <X className="size-4" />
            </button>

            {publish.phase === 'done' ? (
              <div className="space-y-4">
                <span
                  className="inline-flex size-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Check className="size-5" />
                </span>
                <h2
                  id="publish-title"
                  className="text-2xl tracking-tight"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                >
                  {publish.updated ? 'Update sent.' : 'Sent to the site.'}
                </h2>
                <p className="text-sm leading-relaxed" style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}>
                  {isCrush ? 'It’s in the crush corner now, at ' : 'The site rebuilds itself. In a minute or two it’ll be live at '}
                  <span style={{ color: 'var(--ink)' }}>{address}</span>
                  {draft.visible ? (isCrush ? '. Only they (and you) can see it.' : '.') : ', kept hidden as you asked.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {publish.commitUrl ? (
                    <a
                      href={publish.commitUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px]"
                      style={{ ...ui, borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                    >
                      See the change <ArrowUpRight className="size-3.5" />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setSheet(false);
                    }}
                    className="rounded-full px-4 py-2 text-[13px] font-medium cursor-pointer"
                    style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2 pr-8">
                  <h2
                    id="publish-title"
                    className="text-2xl tracking-tight"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  >
                    {draft.editingSlug ? 'Update this piece' : 'Publish this piece'}
                  </h2>
                  <p className="text-sm" style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}>
                    “{draft.title.trim() || 'Untitled'}” · {words.toLocaleString()} words
                  </p>
                </div>

                <dl
                  className="space-y-2 border-y py-3 text-[13px]"
                  style={{ ...ui, borderColor: 'var(--border)' }}
                >
                  {(
                    [
                    ['Address', <BreakablePath key="a" path={address} />],
                    ['Shown as', `${KIND_LABEL[draft.kind]} · ${LANG_LABEL[draft.lang]}`],
                    [
                      'Visibility',
                      draft.visible
                        ? isCrush
                          ? 'Only your crush (and you) can see it'
                          : draft.kind === 'case-study'
                            ? 'Listed with the case studies'
                            : 'Listed in the reading room'
                        : 'Hidden',
                    ],
                    ] as [string, React.ReactNode][]
                  ).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="shrink-0" style={{ color: 'var(--muted)' }}>{k}</dt>
                      <dd className="min-w-0 text-right [overflow-wrap:anywhere]" style={{ color: 'var(--ink)' }}>
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>

                {problems.length > 0 ? (
                  <ul className="space-y-1 text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }} role="alert">
                    {problems.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                ) : null}

                {canPublish ? (
                  <button
                    type="button"
                    onClick={() => {
                      void sendToSite();
                    }}
                    disabled={problems.length > 0 || publish.phase === 'sending'}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                    style={{ ...ui, backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    <Send className="size-4" />
                    {publish.phase === 'sending'
                      ? 'Sending…'
                      : isCrush
                        ? draft.editingSlug
                          ? 'Update for your crush'
                          : 'Send to your crush'
                        : draft.editingSlug
                          ? 'Update on the site'
                          : 'Publish to the site'}
                  </button>
                ) : (
                  <p
                    className="text-[12.5px] leading-relaxed"
                    style={{ ...ui, color: 'var(--muted)' }}
                  >
                    <strong style={{ color: 'var(--accent-amber)' }}>One-tap publishing isn’t connected yet.</strong>{' '}
                    Download the file below and add it to <code>content/projects/</code>, or connect
                    GitHub once and this button posts straight to the site.
                  </p>
                )}

                {publish.phase === 'error' ? (
                  <p className="text-[13px]" style={{ ...ui, color: 'var(--accent-rose)' }} role="alert">
                    {publish.message}
                  </p>
                ) : null}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={download}
                    className="inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full border px-3 text-[13px] cursor-pointer hover:border-[var(--border-strong)]"
                    style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                  >
                    <Download className="size-3.5 shrink-0" />
                    <span className="truncate">Download .mdx</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void copy();
                    }}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border text-[13px] cursor-pointer hover:border-[var(--border-strong)]"
                    style={{ ...ui, borderColor: 'var(--border)', color: 'var(--ink-soft)' }}
                  >
                    <Copy className="size-3.5" /> Copy MDX
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
