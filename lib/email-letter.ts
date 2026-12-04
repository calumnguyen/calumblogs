/*
 * The newsletter template. Pure (no Node imports) so the composer can show a
 * live preview of exactly what goes out.
 *
 * Email clients ignore <style> blocks and most modern CSS, so everything is
 * inline, laid out with a single table, and kept to web-safe serif fonts.
 * The body is the same light markdown the editor writes: headings, quotes,
 * lists, **bold**, *italic*, ~~strike~~, [links](https://…) and --- rules.
 */

export interface LetterInput {
  subject: string;
  /** Short line shown in the inbox list next to the subject. */
  preheader?: string;
  body: string;
  /** Optional button at the end, e.g. to the new piece. */
  cta?: { label: string; url: string } | null;
  siteUrl: string;
  /** Unsubscribe link; a placeholder in previews. */
  unsubscribeUrl: string;
}

const C = {
  page: "#efe9df",
  paper: "#fbf8f3",
  ink: "#1d1a16",
  soft: "#4a433b",
  muted: "#8a8075",
  rule: "#e3dbcf",
  rose: "#a8422b",
};

const SERIF = "Georgia, 'Times New Roman', Times, serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url: string): string | null {
  const trimmed = url.trim();
  return /^(https?:\/\/|mailto:)/i.test(trimmed) ? trimmed : null;
}

/** Inline marks on already-escaped text. */
function inline(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
      // url was escaped with the rest; undo &amp; for the check, re-escape for output.
      const href = safeUrl(url.replace(/&amp;/g, "&"));
      return href
        ? `<a href="${esc(href)}" style="color:${C.rose};text-decoration:underline">${label}</a>`
        : label;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>");
}

const P = `margin:0 0 18px;font-family:${SERIF};font-size:17px;line-height:1.7;color:${C.ink}`;

/** Light markdown to inline-styled HTML. */
export function letterBodyHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];

  const flushPara = (): void => {
    if (para.length) out.push(`<p style="${P}">${para.map((l) => inline(esc(l))).join("<br>")}</p>`);
    para = [];
  };
  const flushList = (): void => {
    if (!list) return;
    const tag = list.ordered ? "ol" : "ul";
    const items = list.items
      .map((i) => `<li style="margin:0 0 8px;padding-left:4px">${inline(esc(i))}</li>`)
      .join("");
    out.push(
      `<${tag} style="margin:0 0 18px;padding-left:24px;font-family:${SERIF};font-size:17px;line-height:1.7;color:${C.ink}">${items}</${tag}>`,
    );
    list = null;
  };
  const flushQuote = (): void => {
    if (!quote.length) return;
    out.push(
      `<blockquote style="margin:0 0 18px;padding:2px 0 2px 18px;border-left:2px solid ${C.rose};font-family:${SERIF};font-size:18px;line-height:1.65;font-style:italic;color:${C.soft}">${quote
        .map((l) => inline(esc(l)))
        .join("<br>")}</blockquote>`,
    );
    quote = [];
  };
  const flushAll = (): void => {
    flushPara();
    flushList();
    flushQuote();
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushAll();
      continue;
    }
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      flushAll();
      const level = heading[1]?.length ?? 2;
      const size = level === 1 ? 26 : level === 2 ? 22 : 19;
      out.push(
        `<h${String(level + 1)} style="margin:28px 0 12px;font-family:${SERIF};font-size:${String(size)}px;line-height:1.3;font-weight:normal;font-style:italic;color:${C.ink}">${inline(esc(heading[2] ?? ""))}</h${String(level + 1)}>`,
      );
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      flushAll();
      out.push(
        `<p style="margin:26px 0;text-align:center;font-family:${SERIF};font-size:16px;letter-spacing:10px;color:${C.muted}">· · ·</p>`,
      );
      continue;
    }
    const q = /^> ?(.*)$/.exec(line);
    if (q) {
      flushPara();
      flushList();
      quote.push(q[1] ?? "");
      continue;
    }
    const bullet = /^[-*] (.+)$/.exec(line);
    const numbered = /^\d+\. (.+)$/.exec(line);
    if (bullet || numbered) {
      flushPara();
      flushQuote();
      const ordered = Boolean(numbered);
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push((bullet?.[1] ?? numbered?.[1]) ?? "");
      continue;
    }
    flushList();
    flushQuote();
    para.push(line);
  }
  flushAll();
  return out.join("\n");
}

/** Plain-text version for clients that don't show HTML. */
export function letterText(input: LetterInput): string {
  const body = input.body
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1$2")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/^#{1,3} /gm, "")
    .replace(/^(-{3,}|\*{3,})$/gm, "· · ·");
  const cta = input.cta ? `\n\n${input.cta.label}: ${input.cta.url}` : "";
  return `${body.trim()}${cta}\n\nC.\n\n--\nmemento-mori · ${input.siteUrl}\nUnsubscribe: ${input.unsubscribeUrl}\n`;
}

/** The whole email document. */
export function letterHtml(input: LetterInput): string {
  const site = esc(input.siteUrl.replace(/^https?:\/\//, ""));
  const ctaUrl = input.cta ? safeUrl(input.cta.url) : null;
  const cta =
    input.cta && ctaUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 26px"><tr><td style="border-radius:999px;background:${C.ink}"><a href="${esc(ctaUrl)}" style="display:inline-block;padding:13px 26px;font-family:${SANS};font-size:14px;font-weight:600;color:${C.paper};text-decoration:none;border-radius:999px">${esc(input.cta.label)} &rarr;</a></td></tr></table>`
      : "";
  const preheader = input.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(input.preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(input.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page}">
${preheader}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}">
<tr><td align="center" style="padding:32px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px">
<tr><td style="padding:0 6px 18px;font-family:${SERIF};font-size:20px;font-style:italic;color:${C.ink}">
<a href="${esc(input.siteUrl)}" style="color:${C.ink};text-decoration:none">memento-mori</a>
<span style="float:right;font-family:${SANS};font-size:11px;font-style:normal;letter-spacing:1.6px;text-transform:uppercase;color:${C.muted};line-height:28px">A letter from Calum</span>
</td></tr>
<tr><td style="background:${C.paper};border:1px solid ${C.rule};border-radius:18px;padding:40px 36px 34px">
<p style="margin:0 0 6px;font-family:${SANS};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:${C.rose}">New on the site</p>
<h1 style="margin:0 0 26px;font-family:${SERIF};font-size:30px;line-height:1.25;font-weight:normal;font-style:italic;color:${C.ink}">${esc(input.subject)}</h1>
${letterBodyHtml(input.body)}
${cta}
<p style="margin:26px 0 0;font-family:${SERIF};font-size:20px;font-style:italic;color:${C.rose}">C.</p>
</td></tr>
<tr><td style="padding:22px 6px 0;font-family:${SANS};font-size:12px;line-height:1.7;color:${C.muted};text-align:center">
You get these because you asked to hear when there’s something new at <a href="${esc(input.siteUrl)}" style="color:${C.muted}">${site}</a>.<br>
<a href="${esc(input.unsubscribeUrl)}" style="color:${C.muted};text-decoration:underline">Unsubscribe</a> any time, one click.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
