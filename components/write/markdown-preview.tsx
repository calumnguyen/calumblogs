import React from 'react';
import { mdxComponents as C } from '@/app/components/mdx';

/*
 * A small, safe Markdown renderer for the editor's Preview. It covers what the
 * formatting toolbar writes (and what the site's MDX shows the same way):
 * headings, quotes, lists, dividers, bold, italic, strikethrough, code and
 * links, plus the toolbar's tags: <u>, <mark>, <Big>, <Small>, <Center>,
 * <Right> and <Space />. Single line breaks stay line breaks, like the site
 * (remark-breaks). It builds React elements only, never raw HTML: any other
 * tag is shown as plain text.
 */

const INLINE =
  /(<(u|mark|Big|Small)>(.+?)<\/\2>|\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|\*(?!\s)(.+?)\*|_(?!\s)(.+?)_|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/;

/** The inline tags, rendered with the site's own pieces so they look the same. */
const TAGS: Record<string, (children: React.ReactNode, key: string) => React.ReactNode> = {
  u: (children, key) => <u key={key}>{children}</u>,
  mark: (children, key) => <mark key={key}>{children}</mark>,
  Big: (children, key) => <C.Big key={key}>{children}</C.Big>,
  Small: (children, key) => <C.Small key={key}>{children}</C.Small>,
};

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
    const [whole, , tag, tagged, bold, bold2, strike, em, em2, code, label, url] = m;
    const render = tag ? TAGS[tag] : undefined;
    if (render) out.push(render(inline(tagged ?? '', k), k));
    else if (bold ?? bold2) out.push(<strong key={k}>{inline(bold ?? bold2 ?? '', k)}</strong>);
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
const SPACE = /^\s*<Space\s*\/>\s*$/;
const ALIGN_LINE = /^\s*<(Center|Right)>(.*)<\/\1>\s*$/;
const ALIGN_OPEN = /^\s*<(Center|Right)>\s*$/;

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
    const alignLine = ALIGN_LINE.exec(line);
    const alignOpen = ALIGN_OPEN.exec(line);
    if (line.trim() === '') {
      flush();
      i += 1;
    } else if (SPACE.test(line)) {
      flush();
      out.push(<C.Space key={k()} />);
      i += 1;
    } else if (alignLine) {
      flush();
      const Align = alignLine[1] === 'Right' ? C.Right : C.Center;
      out.push(<Align key={k()}>{inline(alignLine[2] ?? '', k())}</Align>);
      i += 1;
    } else if (alignOpen) {
      // <Center> … </Center> over several lines: everything inside, aligned.
      const name = alignOpen[1];
      const close = new RegExp(`^\\s*</${name ?? ''}>\\s*$`);
      const end = all.findIndex((l, j) => j > i && close.test(l));
      if (end === -1) {
        para.push(line);
        i += 1;
      } else {
        flush();
        const at = k();
        const Align = name === 'Right' ? C.Right : C.Center;
        out.push(<Align key={at}>{blocks(all.slice(i + 1, end).join('\n'), at)}</Align>);
        i = end + 1;
      }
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
