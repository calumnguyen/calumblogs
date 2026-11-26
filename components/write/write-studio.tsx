'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlignCenter,
  AlignLeft,
  Check,
  Copy,
  Eye,
  Lock,
  PenLine,
} from 'lucide-react';
import type { WritingKind, WritingLang } from '@/lib/writings';

const DEFAULT_NOTE_TITLE = '11:12 on Colorado Blvd';
const DEFAULT_NOTE_BODY = `You asked what I was thinking about while we waited for the light to turn. I looked at the dashboard clock and lied—said it was just the late shift catching up to me.

In truth, I was trying to remember the exact shade of blue your jacket looked under the streetlamp.

Some nights feel too small for a long essay, and too honest for a text message.`;

const DEFAULT_POEM_BODY = `Đèn phố cũ nghiêng mình qua khung cửa,
Gió vừa về chạm nhẹ giấc mơ suông,
Nếu có thể giữ giùm anh một nửa,
Khoảng trời riêng chưa kịp nói lời thương.`;

export function WriteStudio(): React.JSX.Element {
  const router = useRouter();
  const [kind, setKind] = useState<'note' | 'poem'>('note');
  const [align, setAlign] = useState<'left' | 'center'>('left');
  const [lang, setLang] = useState<WritingLang>('bilingual');
  const [location, setLocation] = useState('California, 2026');
  const [title, setTitle] = useState(DEFAULT_NOTE_TITLE);
  const [body, setBody] = useState(DEFAULT_NOTE_BODY);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [copied, setCopied] = useState(false);

  const handleLock = async (): Promise<void> => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.refresh();
  };

  const handleKindChange = (next: 'note' | 'poem'): void => {
    setKind(next);
    if (next === 'poem' && title === DEFAULT_NOTE_TITLE && body === DEFAULT_NOTE_BODY) {
      setTitle('Một đoạn chưa kịp đặt tên');
      setBody(DEFAULT_POEM_BODY);
    } else if (
      next === 'note' &&
      title === 'Một đoạn chưa kịp đặt tên' &&
      body === DEFAULT_POEM_BODY
    ) {
      setTitle(DEFAULT_NOTE_TITLE);
      setBody(DEFAULT_NOTE_BODY);
    }
  };

  const mdxOutput = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const lines = [
      '---',
      `title: "${title.replace(/"/g, '\\"')}"`,
      `description: "${body.split('\n').find((l) => l.trim().length > 0)?.trim().slice(0, 110) ?? ''}"`,
      `date: '${today}'`,
      `kind: ${kind}`,
      `lang: ${lang}`,
      `location: "${location}"`,
    ];
    if (kind === 'poem') {
      lines.push(`align: ${align}`);
    }
    lines.push('published: true', '---', '', body.trim(), '');
    return lines.join('\n');
  }, [title, body, kind, lang, location, align]);

  const handleCopyMdx = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(mdxOutput);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  const paragraphs = useMemo(() => {
    return body
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean);
  }, [body]);

  const isCenteredPoem = kind === 'poem' && align === 'center';

  return (
    <main className="mx-auto w-full max-w-3xl px-6 sm:px-10 pt-10 sm:pt-14 pb-16">
      {/* Studio Header */}
      <div className="mb-8 space-y-2">
        <span
          className="text-xs font-medium"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
        >
          Writing Room · Demo
        </span>
        <h1
          className="text-3xl sm:text-4xl font-normal tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          Write without fighting the layout
        </h1>
        <p
          className="text-sm sm:text-base leading-relaxed"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
        >
          Type a late-night note or press Enter naturally for verse line breaks.
          Toggle Preview to see how it reads on the live site.
        </p>
      </div>

      {/* Minimal Toolbar */}
      <div
        className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-sm border p-3"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          fontFamily: 'var(--font-ui)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Kind switch */}
          <div
            className="flex items-center rounded-full border p-0.5"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
          >
            {(
              [
                { id: 'note', label: 'Note / Blog' },
                { id: 'poem', label: 'Poem' },
              ] as { id: Extract<WritingKind, 'note' | 'poem'>; label: string }[]
            ).map((opt) => {
              const active = kind === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    handleKindChange(opt.id);
                  }}
                  className="rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--ink)' : 'transparent',
                    color: active ? 'var(--bg)' : 'var(--muted)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Poem Alignment */}
          {kind === 'poem' ? (
            <div
              className="flex items-center rounded-full border p-0.5"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setAlign('left');
                }}
                className="rounded-full p-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    align === 'left' ? 'var(--surface-elevated)' : 'transparent',
                  color: align === 'left' ? 'var(--ink)' : 'var(--muted)',
                }}
                aria-label="Align left"
              >
                <AlignLeft className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlign('center');
                }}
                className="rounded-full p-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    align === 'center' ? 'var(--surface-elevated)' : 'transparent',
                  color: align === 'center' ? 'var(--ink)' : 'var(--muted)',
                }}
                aria-label="Align center"
              >
                <AlignCenter className="size-3.5" />
              </button>
            </div>
          ) : null}

          {/* Language selector */}
          <select
            value={lang}
            onChange={(e) => {
              setLang(e.target.value as WritingLang);
            }}
            className="rounded-full border px-3 py-1 text-xs font-medium outline-none cursor-pointer"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--ink-soft)',
            }}
            aria-label="Language"
          >
            <option value="bilingual">Song ngữ (VI/EN)</option>
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Write / Preview */}
          <div
            className="flex items-center rounded-full border p-0.5"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
          >
            <button
              type="button"
              onClick={() => {
                setMode('write');
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  mode === 'write' ? 'var(--surface-elevated)' : 'transparent',
                color: mode === 'write' ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              <PenLine className="size-3" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('preview');
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  mode === 'preview' ? 'var(--surface-elevated)' : 'transparent',
                color: mode === 'preview' ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              <Eye className="size-3" />
              <span>Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              void handleCopyMdx();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors hover:border-[var(--border-strong)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: copied ? 'var(--accent)' : 'var(--ink-soft)',
            }}
          >
            {copied ? (
              <>
                <Check className="size-3" />
                <span>Copied MDX</span>
              </>
            ) : (
              <>
                <Copy className="size-3" />
                <span>Copy MDX</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              void handleLock();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors hover:border-[var(--border-strong)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--muted)',
            }}
            title="Lock writing room"
          >
            <Lock className="size-3" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div
        className="rounded-sm border p-6 sm:p-10 transition-colors"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        {mode === 'write' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                }}
                placeholder="Location, year..."
                className="rounded-full px-3 py-1 text-xs font-medium outline-none"
                style={{
                  fontFamily: 'var(--font-ui)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
                aria-label="Location dateline"
              />
              <span
                className="text-xs"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
              >
                {kind === 'poem'
                  ? 'Single Enter = new line · Double Enter = new stanza'
                  : 'Double Enter = new paragraph'}
              </span>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
              }}
              placeholder="Give this piece a title..."
              className="w-full bg-transparent text-3xl sm:text-4xl font-normal tracking-tight outline-none placeholder:opacity-40"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--ink)',
                textAlign: isCenteredPoem ? 'center' : 'left',
              }}
              aria-label="Piece title"
            />

            <textarea
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
              }}
              rows={12}
              placeholder="Start writing..."
              className="w-full resize-y bg-transparent text-lg leading-[1.9] outline-none placeholder:opacity-40"
              style={{
                fontFamily: 'var(--font-body)',
                color: 'var(--ink-soft)',
                textAlign: isCenteredPoem ? 'center' : 'left',
              }}
              aria-label="Piece content"
            />
          </div>
        ) : (
          <div className={isCenteredPoem ? 'text-center' : 'text-left'}>
            <div
              className={`flex items-center gap-2 text-xs font-medium mb-4 ${
                isCenteredPoem ? 'justify-center' : 'justify-start'
              }`}
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              <span
                style={{
                  color: kind === 'poem' ? 'var(--accent-rose)' : 'var(--accent)',
                }}
              >
                {kind === 'poem' ? 'Poem' : 'Note'}
              </span>
              <span>·</span>
              <span>{location || 'After Midnight'}</span>
            </div>

            <h2
              className="text-3xl sm:text-5xl font-normal tracking-tight leading-[1.14] mb-8"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              {title || 'Untitled'}
            </h2>

            <div className={kind === 'poem' ? 'poem-body' : 'prose-editorial'}>
              {paragraphs.map((block, index) => (
                <p key={index} className="whitespace-pre-line">
                  {block}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Note about publishing workflow */}
      <p
        className="mt-5 text-xs leading-relaxed"
        style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
      >
        Demo note: In production, clicking Publish can either save directly to a
        CMS / database from this screen or automatically sync new pages from a
        Notion database—so you never have to touch code to post.
      </p>
    </main>
  );
}
