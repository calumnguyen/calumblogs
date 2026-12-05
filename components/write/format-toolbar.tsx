'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import {
  AArrowDown,
  AArrowUp,
  AlignCenter,
  AlignRight,
  Bold,
  Heading2,
  Highlighter,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Space,
  Strikethrough,
  Underline,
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

/** **bold**, *italic*, <u>underline</u>…: wraps the selection, or unwraps it. */
function toggleWrap(el: HTMLTextAreaElement, open: string, placeholder: string, close = open): void {
  const { selectionStart: start, selectionEnd: end, value } = el;
  const selected = value.slice(start, end);
  const a = open.length;
  const b = close.length;
  // Already wrapped (marks just outside the selection)? Unwrap.
  if (value.slice(start - a, start) === open && value.slice(end, end + b) === close) {
    replaceRange(el, start - a, end + b, selected, start - a, end - a);
    return;
  }
  // Selection includes the marks? Unwrap.
  if (selected.length >= a + b && selected.startsWith(open) && selected.endsWith(close)) {
    const inner = selected.slice(a, -b);
    replaceRange(el, start, end, inner, start, start + inner.length);
    return;
  }
  const inner = selected || placeholder;
  replaceRange(el, start, end, `${open}${inner}${close}`, start + a, start + a + inner.length);
}

/** <Big>…</Big> or <Small>…</Small>, swapping one for the other. */
function toggleSize(el: HTMLTextAreaElement, size: 'Big' | 'Small'): void {
  const other = size === 'Big' ? 'Small' : 'Big';
  const { selectionStart: start, selectionEnd: end, value } = el;
  const o = `<${other}>`;
  const c = `</${other}>`;
  if (value.slice(start - o.length, start) === o && value.slice(end, end + c.length) === c) {
    const selected = value.slice(start, end);
    const text = `<${size}>${selected}</${size}>`;
    const from = start - o.length;
    replaceRange(el, from, end + c.length, text, from + size.length + 2, from + size.length + 2 + selected.length);
    return;
  }
  toggleWrap(el, `<${size}>`, size === 'Big' ? 'larger text' : 'smaller text', `</${size}>`);
}

/** Blank lines before and after a block, so the site reads it as its own block. */
function padBlock(value: string, start: number, end: number): { lead: string; trail: string } {
  const before = value.slice(0, start);
  const after = value.slice(end);
  return {
    lead: before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n',
    trail: after === '' || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n',
  };
}

/**
 * Centers or right-aligns the selected lines: <Center>one line</Center>, or
 * <Center> … </Center> around several. Again on the same lines undoes it;
 * the other alignment swaps.
 */
function toggleAlign(el: HTMLTextAreaElement, name: 'Center' | 'Right'): void {
  const { selectionStart, selectionEnd, value } = el;
  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const nextBreak = value.indexOf('\n', selectionEnd);
  const lineEnd = nextBreak === -1 ? value.length : nextBreak;
  const chunk = value.slice(lineStart, lineEnd);
  const wrapped = (inner: string, multi: boolean): string =>
    multi ? `<${name}>\n${inner}\n</${name}>` : `<${name}>${inner}</${name}>`;
  const put = (from: number, to: number, text: string): void => {
    replaceRange(el, from, to, text, from, from + text.length);
  };

  const one = /^<(Center|Right)>(.*)<\/\1>$/.exec(chunk);
  if (one) {
    put(lineStart, lineEnd, one[1] === name ? (one[2] ?? '') : wrapped(one[2] ?? '', false));
    return;
  }
  const many = /^<(Center|Right)>\n([\s\S]*)\n<\/\1>$/.exec(chunk);
  if (many) {
    put(lineStart, lineEnd, many[1] === name ? (many[2] ?? '') : wrapped(many[2] ?? '', true));
    return;
  }
  // The selected lines sit between an opening and a closing tag line.
  if (lineStart > 0 && nextBreak !== -1) {
    const prevStart = value.lastIndexOf('\n', lineStart - 2) + 1;
    const prevLine = value.slice(prevStart, lineStart - 1);
    const afterEnd = value.indexOf('\n', lineEnd + 1);
    const nextEnd = afterEnd === -1 ? value.length : afterEnd;
    const nextLine = value.slice(lineEnd + 1, nextEnd);
    const opened = /^<(Center|Right)>$/.exec(prevLine);
    if (opened && nextLine === `</${opened[1] ?? ''}>`) {
      put(prevStart, nextEnd, opened[1] === name ? chunk : wrapped(chunk, true));
      return;
    }
  }

  const multi = chunk.includes('\n');
  const inner = chunk.trim() ? chunk : name === 'Center' ? 'centered text' : 'text on the right';
  const { lead, trail } = padBlock(value, lineStart, lineEnd);
  const text = wrapped(inner, multi);
  const at = lineStart + lead.length;
  replaceRange(el, lineStart, lineEnd, `${lead}${text}${trail}`, at, at + text.length);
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

/** Extra room (say, between stanzas) on its own line. */
function insertSpace(el: HTMLTextAreaElement): void {
  const { selectionStart: start, selectionEnd: end, value } = el;
  const { lead, trail } = padBlock(value, start, end);
  const text = `${lead}<Space />${trail || '\n\n'}`;
  replaceRange(el, start, end, text, start + text.length, start + text.length);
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
  { label: 'Underline', shortcut: 'U', Icon: Underline, run: (el) => { toggleWrap(el, '<u>', 'underlined', '</u>'); } },
  { label: 'Strikethrough', Icon: Strikethrough, run: (el) => { toggleWrap(el, '~~', 'crossed out'); } },
  { label: 'Highlight', Icon: Highlighter, run: (el) => { toggleWrap(el, '<mark>', 'highlighted', '</mark>'); } },
  'sep',
  { label: 'Heading', Icon: Heading2, run: (el) => { toggleLines(el, 'h2'); } },
  { label: 'Subheading', Icon: Heading3, run: (el) => { toggleLines(el, 'h3'); } },
  { label: 'Larger text', Icon: AArrowUp, run: (el) => { toggleSize(el, 'Big'); } },
  { label: 'Smaller text', Icon: AArrowDown, run: (el) => { toggleSize(el, 'Small'); } },
  'sep',
  { label: 'Quote', Icon: Quote, run: (el) => { toggleLines(el, 'quote'); } },
  { label: 'Bulleted list', Icon: List, run: (el) => { toggleLines(el, 'bullet'); } },
  { label: 'Numbered list', Icon: ListOrdered, run: (el) => { toggleLines(el, 'number'); } },
  'sep',
  { label: 'Center these lines', Icon: AlignCenter, run: (el) => { toggleAlign(el, 'Center'); } },
  { label: 'Align these lines right', Icon: AlignRight, run: (el) => { toggleAlign(el, 'Right'); } },
  'sep',
  { label: 'Link', shortcut: 'K', Icon: Link2, run: insertLink },
  { label: 'Divider', Icon: Minus, run: insertDivider },
  { label: 'Extra space', Icon: Space, run: insertSpace },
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
      className="sticky top-0 z-20 -mx-5 -mt-6 mb-4 flex rounded-t-xl sm:-mt-10 items-center gap-0.5 overflow-x-auto border-b px-3 py-1.5 backdrop-blur-md sm:-mx-10 sm:flex-wrap sm:overflow-visible sm:px-8 [scrollbar-width:none]"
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
