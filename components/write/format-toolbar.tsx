'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
} from 'lucide-react';

/*
 * Formatting for the writing area. The body is Markdown (what the site's MDX
 * understands), so each button writes the Markdown for you. Edits go through
 * the browser's own insertText so ⌘Z / Ctrl+Z still undoes them.
 */

type Area = React.RefObject<HTMLTextAreaElement | null>;

/** Replace [start, end) with `text`, then select [selStart, selEnd). */
function replaceRange(el: HTMLTextAreaElement, start: number, end: number, text: string, selStart: number, selEnd: number): void {
  el.focus();
  el.setSelectionRange(start, end);
  // insertText is still the only way to keep the textarea's undo stack;
  // fall back to setting the value where it's missing.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- no replacement keeps native undo
  const ok = document.execCommand('insertText', false, text);
  if (!ok) {
    el.setRangeText(text, start, end, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  el.setSelectionRange(selStart, selEnd);
}

/** **bold**, *italic*, ~~strike~~: wraps the selection, or unwraps it. */
function toggleWrap(el: HTMLTextAreaElement, mark: string, placeholder: string): void {
  const { selectionStart: start, selectionEnd: end, value } = el;
  const selected = value.slice(start, end);
  const n = mark.length;
  // Already wrapped (marks just outside the selection)? Unwrap.
  if (value.slice(start - n, start) === mark && value.slice(end, end + n) === mark) {
    replaceRange(el, start - n, end + n, selected, start - n, end - n);
    return;
  }
  // Selection includes the marks? Unwrap.
  if (selected.length >= n * 2 && selected.startsWith(mark) && selected.endsWith(mark)) {
    const inner = selected.slice(n, -n);
    replaceRange(el, start, end, inner, start, start + inner.length);
    return;
  }
  const inner = selected || placeholder;
  replaceRange(el, start, end, `${mark}${inner}${mark}`, start + n, start + n + inner.length);
}

/** Line prefixes (headings, quote, lists): toggles them on every selected line. */
function toggleLines(el: HTMLTextAreaElement, kind: 'h2' | 'h3' | 'quote' | 'bullet' | 'number'): void {
  const { selectionStart, selectionEnd, value } = el;
  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const nextBreak = value.indexOf('\n', selectionEnd);
  const lineEnd = nextBreak === -1 ? value.length : nextBreak;
  const lines = value.slice(lineStart, lineEnd).split('\n');

  const pattern: Record<typeof kind, RegExp> = {
    h2: /^## /,
    h3: /^### /,
    quote: /^> ?/,
    bullet: /^[-*] /,
    number: /^\d+\. /,
  };
  // Strip any other block prefix first, so H2 → H3 swaps instead of stacking.
  const anyPrefix = /^(#{1,6} |> ?|[-*] |\d+\. )/;
  const nonEmpty = lines.filter((l) => l.trim() !== '');
  const allHave = nonEmpty.length > 0 && nonEmpty.every((l) => pattern[kind].test(l));

  let count = 0;
  const next = lines.map((line) => {
    if (line.trim() === '') return line;
    const bare = line.replace(anyPrefix, '');
    if (allHave) return bare;
    count += 1;
    const prefix =
      kind === 'h2' ? '## ' : kind === 'h3' ? '### ' : kind === 'quote' ? '> ' : kind === 'bullet' ? '- ' : `${String(count)}. `;
    return prefix + bare;
  });
  const text = next.join('\n');
  replaceRange(el, lineStart, lineEnd, text, lineStart, lineStart + text.length);
}

/** [text](https://…) with the address selected, ready to paste over. */
function insertLink(el: HTMLTextAreaElement): void {
  const { selectionStart: start, selectionEnd: end, value } = el;
  const selected = value.slice(start, end);
  const looksLikeUrl = /^https?:\/\/\S+$/.test(selected);
  const label = looksLikeUrl ? 'link text' : selected || 'link text';
  const url = looksLikeUrl ? selected : 'https://';
  const text = `[${label}](${url})`;
  if (looksLikeUrl || selected) {
    // Select whichever part still needs typing.
    const at = looksLikeUrl ? start + 1 : start + label.length + 3;
    const len = looksLikeUrl ? label.length : url.length;
    replaceRange(el, start, end, text, at, at + len);
  } else {
    replaceRange(el, start, end, text, start + 1, start + 1 + label.length);
  }
}

/** A divider on its own line, with blank lines around it. */
function insertDivider(el: HTMLTextAreaElement): void {
  const { selectionStart: start, selectionEnd: end, value } = el;
  const before = value.slice(0, start);
  const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const text = `${lead}---\n\n`;
  replaceRange(el, start, end, text, start + text.length, start + text.length);
}

interface Tool {
  label: string;
  shortcut?: string;
  Icon: typeof Bold;
  run: (el: HTMLTextAreaElement) => void;
}

const TOOLS: (Tool | 'sep')[] = [
  { label: 'Bold', shortcut: 'B', Icon: Bold, run: (el) => { toggleWrap(el, '**', 'bold text'); } },
  { label: 'Italic', shortcut: 'I', Icon: Italic, run: (el) => { toggleWrap(el, '*', 'italic text'); } },
  { label: 'Strikethrough', Icon: Strikethrough, run: (el) => { toggleWrap(el, '~~', 'crossed out'); } },
  'sep',
  { label: 'Heading', Icon: Heading2, run: (el) => { toggleLines(el, 'h2'); } },
  { label: 'Subheading', Icon: Heading3, run: (el) => { toggleLines(el, 'h3'); } },
  { label: 'Quote', Icon: Quote, run: (el) => { toggleLines(el, 'quote'); } },
  'sep',
  { label: 'Bulleted list', Icon: List, run: (el) => { toggleLines(el, 'bullet'); } },
  { label: 'Numbered list', Icon: ListOrdered, run: (el) => { toggleLines(el, 'number'); } },
  'sep',
  { label: 'Link', shortcut: 'K', Icon: Link2, run: insertLink },
  { label: 'Divider', Icon: Minus, run: insertDivider },
];

const noop = (): (() => void) => () => undefined;
/** ⌘ on Apple devices, Ctrl elsewhere (Ctrl on the server, then corrected). */
function useModKey(): string {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl+'),
    () => 'Ctrl+',
  );
}

export function FormatToolbar({ area }: { area: Area }): React.JSX.Element {
  // ⌘B / ⌘I / ⌘K (Ctrl on Windows) while typing in the body.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent): void => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      const tool = TOOLS.find((t): t is Tool => t !== 'sep' && t.shortcut?.toLowerCase() === e.key.toLowerCase());
      if (!tool) return;
      e.preventDefault();
      tool.run(el);
    };
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('keydown', onKey);
    };
  }, [area]);

  const mod = useModKey();

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="sticky top-0 z-20 -mx-5 -mt-6 mb-4 flex rounded-t-xl sm:-mt-10 items-center gap-0.5 overflow-x-auto border-b px-3 py-1.5 backdrop-blur-md sm:-mx-10 sm:px-8 [scrollbar-width:none]"
      style={{ borderColor: 'var(--border)', backgroundColor: 'color-mix(in srgb, var(--surface) 88%, transparent)' }}
    >
      {TOOLS.map((tool, i) =>
        tool === 'sep' ? (
          <span key={`sep-${String(i)}`} className="mx-1 h-5 w-px shrink-0" style={{ backgroundColor: 'var(--border)' }} aria-hidden="true" />
        ) : (
          <button
            key={tool.label}
            type="button"
            // Keep the text selection: don't let the button take focus on press.
            onMouseDown={(e) => {
              e.preventDefault();
            }}
            onClick={() => {
              if (area.current) tool.run(area.current);
            }}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-[var(--surface-elevated)] hover:text-[var(--ink)] cursor-pointer"
            style={{ color: 'var(--ink-soft)' }}
            aria-label={tool.shortcut ? `${tool.label} (${mod}${tool.shortcut})` : tool.label}
            title={tool.shortcut ? `${tool.label} (${mod}${tool.shortcut})` : tool.label}
          >
            <tool.Icon className="size-4" aria-hidden="true" />
          </button>
        ),
      )}
    </div>
  );
}
