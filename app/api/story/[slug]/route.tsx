import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { allProjects } from 'contentlayer/generated';
import { isVisible, readPieceSettings } from '@/lib/piece-settings';
import { siteConfig } from '@/lib/seo-config';
import { toWritingSummary } from '@/lib/writings';

/*
 * A 1080×1920 story card for a public piece, made to be shared into an
 * Instagram or Facebook story: the words lead. The whole piece when it fits,
 * smaller type for longer ones, and a pointer to the site past that. Crush letters aren't in the public library, so they
 * can never get one.
 */

const W = 1080;
const H = 1920;

const KIND_LABEL: Record<string, string> = {
  poem: 'A poem',
  note: 'A note',
  essay: 'An essay',
  'case-study': 'A case study',
  archive: 'From the archive',
};

const dir = join(process.cwd(), 'assets/story');
type Fonts = NonNullable<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']>;
let assets: Promise<{ fonts: Fonts }> | null = null;

function loadAssets(): NonNullable<typeof assets> {
  assets ??= (async () => {
    const read = (file: string): Promise<Buffer> => readFile(join(dir, file));
    const [titleLatin, titleVi, bodyLatin, bodyVi, uiLatin, uiVi] = await Promise.all([
      read('spectral-latin-500-italic.woff'),
      read('spectral-vietnamese-500-italic.woff'),
      read('spectral-latin-400-normal.woff'),
      read('spectral-vietnamese-400-normal.woff'),
      read('be-vietnam-pro-latin-500-normal.woff'),
      read('be-vietnam-pro-vietnamese-500-normal.woff'),
    ]);
    return {
      fonts: [
        { name: 'Spectral', data: titleLatin, weight: 500, style: 'italic' },
        { name: 'Spectral', data: titleVi, weight: 500, style: 'italic' },
        { name: 'Spectral', data: bodyLatin, weight: 400, style: 'normal' },
        { name: 'Spectral', data: bodyVi, weight: 400, style: 'normal' },
        { name: 'UI', data: uiLatin, weight: 500, style: 'normal' },
        { name: 'UI', data: uiVi, weight: 500, style: 'normal' },
      ],
    };
  })();
  return assets;
}

/** The piece as plain lines; '' marks a paragraph break. */
function linesOf(raw: string): string[] {
  const text = raw
    .replace(/\r/g, '')
    .replace(/^import .*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/(\*\*|__|\*|_|~~|`)(?=\S)([\s\S]*?\S)\1/g, '$2')
    .replace(/^\s*([-*_]\s*){3,}$/gm, '');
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
  return lines.reduce((h, l) => h + (l ? Math.max(1, Math.ceil(l.length / perLine)) * lh : size * 0.8), 0);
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
      const part = line.slice(0, chars);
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
  const summary = toWritingSummary(doc);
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
              fontFamily: 'Spectral',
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
            marginTop: 30,
            fontFamily: 'UI',
            fontSize: 24,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#a8422b',
          }}
        >
          {`${KIND_LABEL[summary.kind] ?? 'A piece'} by Calum Nguyen`}
        </span>
        <span
          style={{
            marginTop: 14,
            fontFamily: 'Spectral',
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
              <span key={i} style={{ fontFamily: 'Spectral', fontSize: body.size, lineHeight: 1.5, color: '#3a332c' }}>
                {line}
              </span>
            ) : (
              <span key={i} style={{ height: body.size * 0.8 }} />
            ),
          )}
        </div>
        {body.cut ? (
          <span style={{ marginTop: 28, fontFamily: 'UI', fontSize: 24, letterSpacing: 1, color: '#a8422b' }}>
            {`Keep reading at ${site}`}
          </span>
        ) : null}
      </div>
      <span
        style={{ marginTop: 56, fontFamily: 'UI', fontSize: 30, letterSpacing: 2, color: 'rgba(236,230,220,0.72)' }}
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
