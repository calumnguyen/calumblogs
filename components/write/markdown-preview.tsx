import React from 'react';
import { mdxComponents as C } from '@/app/components/mdx';

/*
 * A small, safe Markdown renderer for the editor's Preview. It covers what the
 * formatting toolbar writes (and what the site's MDX shows the same way):
 * headings, quotes, lists, dividers, bold, italic, strikethrough, code and
 * links. Single line breaks stay line breaks, like the site (remark-breaks).
 * It builds React elements only, never raw HTML.
 */

const INLINE =
  /(\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|\*(?!\s)(.+?)\*|_(?!\s)(.+?)_|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/;

function safeHref(url: string): string | null {
  return /^(https?:\/\/|mailto:|\/|#)/i.test(url) ? url : null;
}

function inline(text: string, key = 'i'): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let rest = text;
  let n = 0;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) {
      out.push(rest);
      break;
    }
    if (m.index > 0) out.push(rest.slice(0, m.index));
    const k = `${key}-${String(n++)}`;
    const [whole, , bold, bold2, strike, em, em2, code, label, url] = m;
    if (bold ?? bold2) out.push(<strong key={k}>{inline(bold ?? bold2 ?? '', k)}</strong>);
    else if (strike) out.push(<del key={k}>{inline(strike, k)}</del>);
    else if (em ?? em2) out.push(<em key={k}>{inline(em ?? em2 ?? '', k)}</em>);
    else if (code) out.push(<C.code key={k}>{code}</C.code>);
    else if (label && url) {
      const href = safeHref(url);
      out.push(
        href ? (
          <C.a key={k} href={href}>
            {inline(label, k)}
          </C.a>
        ) : (
          label
        ),
      );
    }
    rest = rest.slice(m.index + whole.length);
  }
  return out;
}

/** Lines joined with <br>, the way the site keeps single line breaks. */
function lines(list: string[], key: string): React.ReactNode[] {
  return list.flatMap((line, i) => [
    ...(i > 0 ? [<br key={`${key}-br${String(i)}`} />] : []),
    ...inline(line, `${key}-${String(i)}`),
  ]);
}

const HEADING = /^(#{1,6})\s+(.*)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const QUOTE = /^>\s?(.*)$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBER = /^\s*(\d+)[.)]\s+(.*)$/;

function blocks(src: string, key = 'b'): React.ReactNode[] {
  const all = src.replace(/\r\n?/g, '\n').split('\n');
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  let i = 0;
  const k = (): string => `${key}-${String(out.length)}`;
  const flush = (): void => {
    if (para.length) out.push(<C.p key={k()}>{lines(para, k())}</C.p>);
    para = [];
  };

  while (i < all.length) {
    const line = all[i] ?? '';
    const heading = HEADING.exec(line);
    if (line.trim() === '') {
      flush();
      i += 1;
    } else if (heading) {
      flush();
      const level = heading[1]?.length ?? 2;
      const Tag = level <= 2 ? C.h2 : level === 3 ? C.h3 : C.h4;
      out.push(<Tag key={k()}>{inline(heading[2] ?? '', k())}</Tag>);
      i += 1;
    } else if (RULE.test(line) && para.length === 0) {
      out.push(<C.hr key={k()} />);
      i += 1;
    } else if (QUOTE.test(line)) {
      flush();
      const quoted: string[] = [];
      while (i < all.length && QUOTE.test(all[i] ?? '')) {
        quoted.push(QUOTE.exec(all[i] ?? '')?.[1] ?? '');
        i += 1;
      }
      const at = k();
      out.push(<C.blockquote key={at}>{blocks(quoted.join('\n'), at)}</C.blockquote>);
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      flush();
      const ordered = NUMBER.test(line);
      const pattern = ordered ? NUMBER : BULLET;
      const items: string[] = [];
      while (i < all.length && pattern.test(all[i] ?? '')) {
        const m = pattern.exec(all[i] ?? '');
        items.push((ordered ? m?.[2] : m?.[1]) ?? '');
        i += 1;
      }
      const at = k();
      const children = items.map((item, j) => <C.li key={`${at}-${String(j)}`}>{inline(item, `${at}-${String(j)}`)}</C.li>);
      out.push(
        ordered ? (
          <C.ol key={at}>{children}</C.ol>
        ) : (
          <C.ul key={at}>{children}</C.ul>
        ),
      );
    } else {
      para.push(line);
      i += 1;
    }
  }
  flush();
  return out;
}

export function MarkdownPreview({ source }: { source: string }): React.JSX.Element {
  return <div className="mdx">{blocks(source)}</div>;
}
