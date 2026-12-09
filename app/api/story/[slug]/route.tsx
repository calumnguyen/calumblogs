import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { allProjects } from 'contentlayer/generated';
import { isVisible, readPieceSettings } from '@/lib/piece-settings';
import { siteConfig } from '@/lib/seo-config';

/*
 * A 1080×1920 story card for a public piece, made to be shared into an
 * Instagram or Facebook story: the words lead. The whole piece when it fits,
 * smaller type for longer ones, and a pointer to the site past that. Crush letters aren't in the public library, so they
 * can never get one.
 */

const W = 1080;
const H = 1920;

const dir = join(process.cwd(), 'assets/story');
type Fonts = NonNullable<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']>;
let assets: Promise<{ fonts: Fonts }> | null = null;

/*
 * Each face in three subsets, each under its own family name, listed in
 * fontFamily as a fallback chain.
 */
const FACES: { name: string; file: string; weight: 400 | 500 | 700; style: 'normal' | 'italic' }[] = [
  { name: 'Spectral', file: 'spectral-{s}-500-italic.woff', weight: 500, style: 'italic' },
  { name: 'Spectral', file: 'spectral-{s}-400-normal.woff', weight: 400, style: 'normal' },
  { name: 'Spectral', file: 'spectral-{s}-400-italic.woff', weight: 400, style: 'italic' },
  { name: 'Spectral', file: 'spectral-{s}-700-normal.woff', weight: 700, style: 'normal' },
  { name: 'Spectral', file: 'spectral-{s}-700-italic.woff', weight: 700, style: 'italic' },
  { name: 'UI', file: 'be-vietnam-pro-{s}-500-normal.woff', weight: 500, style: 'normal' },
];
// Vietnamese first: it alone covers every Vietnamese letter, so a word never
// gets split across faces (or handed to the UI font) halfway through.
const SUBSETS = [
  { subset: 'vietnamese', suffix: ' Vi' },
  { subset: 'latin', suffix: '' },
  { subset: 'latin-ext', suffix: ' Ext' },
];
/** A family plus its subsets, for fontFamily. */
const stack = (name: string): string => SUBSETS.map(({ suffix }) => `'${name}${suffix}'`).join(', ');
const SERIF = stack('Spectral');
const SANS = stack('UI');

function loadAssets(): NonNullable<typeof assets> {
  assets ??= (async () => {
    const fonts = await Promise.all(
      FACES.flatMap((face) =>
        SUBSETS.map(async ({ subset, suffix }) => ({
          name: `${face.name}${suffix}`,
          weight: face.weight,
          style: face.style,
          data: await readFile(join(dir, face.file.replace('{s}', subset))),
        })),
      ),
    );
    return { fonts };
  })();
  return assets;
}

/*
 * Bold, italic, underline and highlight survive onto the card as private-use
 * marks around the text, so lengths and cuts work on the visible text alone.
 */
const B = ['\uE001', '\uE002'] as const;
const I = ['\uE003', '\uE004'] as const;
const U = ['\uE005', '\uE006'] as const;
const M = ['\uE007', '\uE008'] as const;
const MARKS = /[\uE001-\uE008]/g;

const visible = (line: string): string => line.replace(MARKS, '');

/** The piece as lines with format marks; '' marks a paragraph break. */
function linesOf(raw: string): string[] {
  const text = raw
    .replace(/\r/g, '')
    .replace(MARKS, '')
    .replace(/^import .*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<u>([\s\S]*?)<\/u>/g, `${U[0]}$1${U[1]}`)
    .replace(/<mark>([\s\S]*?)<\/mark>/g, `${M[0]}$1${M[1]}`)
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/^\s*([-*_]\s*){3,}$/gm, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/(\*\*|__)(?=\S)([^\n]*?\S)\1/g, `${B[0]}$2${B[1]}`)
    .replace(/\*(?=\S)([^*\n]*?\S)\*/g, `${I[0]}$1${I[1]}`)
    .replace(/(^|[^\p{L}\p{N}])_(?=\S)([^_\n]*?\S)_(?![\p{L}\p{N}])/gu, `$1${I[0]}$2${I[1]}`)
    .replace(/(~~|`)(?=\S)([^\n]*?\S)\1/g, '$2');
  const out: string[] = [];
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (t) out.push(t);
    else if (out.length && out[out.length - 1] !== '') out.push('');
  }
  while (out[out.length - 1] === '') out.pop();
  return out;
}

const TEXT_W = 768;
const TEXT_H = 1180;

/** Rough height of the lines at a size, wrapped to the card. */
function heightAt(lines: string[], size: number): number {
  const perLine = Math.floor(TEXT_W / (size * 0.47));
  const lh = size * 1.5;
  return lines.reduce((h, l) => h + (l ? Math.max(1, Math.ceil(visible(l).length / perLine)) * lh : size * 0.8), 0);
}

/** The start of a line holding `chars` visible characters, marks kept. */
function cutVisible(line: string, chars: number): string {
  let seen = 0;
  let i = 0;
  for (; i < line.length && seen < chars; i++) if (!/[\uE001-\uE008]/.test(line[i] ?? '')) seen++;
  return line.slice(0, i);
}

interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  mark: boolean;
}

/** Splits a marked line into runs of one style each. */
function runsOf(line: string): Run[] {
  const runs: Run[] = [];
  const state = { bold: false, italic: false, underline: false, mark: false };
  let text = '';
  const flush = (): void => {
    if (text) runs.push({ text, ...state });
    text = '';
  };
  for (const ch of line) {
    const turn =
      ch === B[0] || ch === B[1]
        ? 'bold'
        : ch === I[0] || ch === I[1]
          ? 'italic'
          : ch === U[0] || ch === U[1]
            ? 'underline'
            : ch === M[0] || ch === M[1]
              ? 'mark'
              : null;
    if (!turn) {
      text += ch;
      continue;
    }
    flush();
    state[turn] = ch === B[0] || ch === I[0] || ch === U[0] || ch === M[0];
  }
  flush();
  return runs;
}

/**
 * The card renderer can't mix styles inside one run of text, so each word is
 * its own box (keeping its own styled pieces) and the line wraps word by word.
 */
function wordsOf(runs: Run[]): Run[][] {
  const words: Run[][] = [];
  let word: Run[] = [];
  for (const run of runs) {
    run.text.split(/(\s+)/).forEach((piece) => {
      if (/^\s+$/.test(piece)) {
        if (word.length) words.push(word);
        word = [];
      } else if (piece) word.push({ ...run, text: piece });
    });
  }
  if (word.length) words.push(word);
  return words;
}

/** The largest size that fits the whole piece; past that, cut and point to the site. */
function fit(lines: string[]): { lines: string[]; size: number; cut: boolean } {
  for (const size of [46, 42, 38, 35, 32, 30, 28, 26]) {
    if (heightAt(lines, size) <= TEXT_H) return { lines, size, cut: false };
  }
  const size = 28;
  const budget = TEXT_H - size * 1.5 * 2;
  const kept: string[] = [];
  for (const line of lines) {
    if (heightAt([...kept, line], size) <= budget) {
      kept.push(line);
      continue;
    }
    // Fill what room is left with the start of this line.
    const room = budget - heightAt(kept, size);
    const perLine = Math.floor(TEXT_W / (size * 0.47));
    const chars = Math.floor(room / (size * 1.5)) * perLine;
    if (line && chars > 20) {
      const part = cutVisible(line, chars);
      kept.push(`${part.slice(0, Math.max(part.lastIndexOf(' '), chars - 20)).replace(/[\s,.;:–-]+$/, '')}…`);
    }
    break;
  }
  while (kept[kept.length - 1] === '') kept.pop();
  return { lines: kept, size, cut: true };
}

const MARK = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="#1d1a16" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7C4.5 11.5 4.5 20.5 7.5 25" opacity=".6"/><path d="M24.5 7C27.5 11.5 27.5 20.5 24.5 25" opacity=".6"/><path d="M11 11.5C11 16.5 21 16.5 21 11.5"/><path d="M11 11.5C13 11.5 14.6 12.8 16 14.6 17.4 12.8 19 11.5 21 11.5"/><path d="M16 16v9M13 25h6"/></g></svg>`,
)}`;

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }): Promise<Response> {
  const { slug } = await params;
  const doc = allProjects.find((p) => p.slug === slug);
  if (!doc) return new Response('Not found', { status: 404 });
  const settings = await readPieceSettings().catch(() => null);
  if (!settings) return new Response('Unavailable', { status: 503 });
  if (!isVisible(doc, settings)) {
    return new Response('Not found', { status: 404 });
  }
  const { fonts } = await loadAssets();
  const body = fit(linesOf(doc.body.raw));
  const site = siteConfig.url.replace(/^https?:\/\//, '');
  const titleSize = doc.title.length > 60 ? 56 : doc.title.length > 32 ? 66 : 80;

  return new ImageResponse(
    <div
      style={{
        width: W,
        height: H,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#100e0c',
        backgroundImage:
          'radial-gradient(circle at 50% 18%, rgba(201,90,62,0.38), rgba(16,14,12,0) 55%), radial-gradient(circle at 20% 92%, rgba(120,140,100,0.22), rgba(16,14,12,0) 45%)',
      }}
    >
      <div
        style={{
          width: 880,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#f8f3ea',
          borderRadius: 44,
          padding: 56,
          maxHeight: 1640,
          boxShadow: '0 40px 120px rgba(0,0,0,0.55)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK} width={44} height={44} alt="" />
          <span
            style={{
              marginLeft: 14,
              fontFamily: SERIF,
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: 34,
              color: '#1d1a16',
            }}
          >
            memento-mori
          </span>
        </div>
        <span
          style={{
            marginTop: 34,
            fontFamily: SERIF,
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: titleSize,
            lineHeight: 1.12,
            color: '#1d1a16',
          }}
        >
          {doc.title}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 30 }}>
          {body.lines.map((line, i) =>
            line ? (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'baseline',
                  columnGap: body.size * 0.26,
                  fontFamily: SERIF,
                  fontSize: body.size,
                  lineHeight: 1.5,
                  color: '#3a332c',
                }}
              >
                {wordsOf(runsOf(line)).map((word, j) => (
                  <span key={j} style={{ display: 'flex', alignItems: 'baseline' }}>
                    {word.map((run, k) => (
                      <span
                        key={k}
                        style={{
                          fontWeight: run.bold ? 700 : 400,
                          fontStyle: run.italic ? 'italic' : 'normal',
                          textDecoration: run.underline ? 'underline' : 'none',
                          backgroundColor: run.mark ? 'rgba(232,180,90,0.45)' : 'transparent',
                          color: run.bold ? '#1d1a16' : '#3a332c',
                        }}
                      >
                        {run.text}
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            ) : (
              <span key={i} style={{ height: body.size * 0.8 }} />
            ),
          )}
        </div>
        <span
          style={{
            marginTop: 30,
            fontFamily: SERIF,
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 40,
            color: '#a8422b',
          }}
        >
          gôn
        </span>
        {body.cut ? (
          <span style={{ marginTop: 28, fontFamily: SANS, fontSize: 24, letterSpacing: 1, color: '#a8422b' }}>
            {`Keep reading at ${site}`}
          </span>
        ) : null}
      </div>
      <span
        style={{ marginTop: 56, fontFamily: SANS, fontSize: 30, letterSpacing: 2, color: 'rgba(236,230,220,0.72)' }}
      >
        {site}
      </span>
    </div>,
    {
      width: W,
      height: H,
      fonts,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
    },
  );
}
