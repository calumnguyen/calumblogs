import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { allProjects } from 'contentlayer/generated';
import { isVisible, readPieceSettings } from '@/lib/piece-settings';
import { siteConfig } from '@/lib/seo-config';
import { toWritingSummary } from '@/lib/writings';

/*
 * A 1080×1920 story card for a public piece, made to be shared into an
 * Instagram or Facebook story: the still life like album art, the title, a
 * few lines, the site. Crush letters aren't in the public library, so they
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
let assets: Promise<{ fonts: Fonts; art: string }> | null = null;

function loadAssets(): NonNullable<typeof assets> {
  assets ??= (async () => {
    const read = (file: string): Promise<Buffer> => readFile(join(dir, file));
    const [titleLatin, titleVi, bodyLatin, bodyVi, uiLatin, uiVi, art] = await Promise.all([
      read('spectral-latin-500-italic.woff'),
      read('spectral-vietnamese-500-italic.woff'),
      read('spectral-latin-400-normal.woff'),
      read('spectral-vietnamese-400-normal.woff'),
      read('be-vietnam-pro-latin-500-normal.woff'),
      read('be-vietnam-pro-vietnamese-500-normal.woff'),
      read('art.jpg'),
    ]);
    return {
      art: `data:image/jpeg;base64,${art.toString('base64')}`,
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

function excerptOf(text: string, max = 170): string {
  const flat = text
    .replace(/\s*\n+\s*/g, ' / ')
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\s+/g, ' ')
    .trim()
    // The renderer drops a plain space before a word set in the Vietnamese subset.
    .replace(/ \/ /g, ' /\u00a0');
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20)).replace(/[\s/,.;:–-]+$/, '')}…`;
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
  const { fonts, art } = await loadAssets();
  const excerpt = excerptOf(summary.excerpt ?? summary.description);
  const site = siteConfig.url.replace(/^https?:\/\//, '');
  const titleSize = doc.title.length > 60 ? 64 : doc.title.length > 32 ? 76 : 92;

  return new ImageResponse(
    (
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
            boxShadow: '0 40px 120px rgba(0,0,0,0.55)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} width={768} height={531} style={{ borderRadius: 26, objectFit: 'cover' }} alt="" />
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 44 }}>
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
              marginTop: 34,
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
          {excerpt ? (
            <span
              style={{
                marginTop: 26,
                fontFamily: 'Spectral',
                fontSize: 34,
                lineHeight: 1.5,
                color: '#5a5047',
              }}
            >
              {excerpt}
            </span>
          ) : null}
        </div>
        <span
          style={{ marginTop: 56, fontFamily: 'UI', fontSize: 30, letterSpacing: 2, color: 'rgba(236,230,220,0.72)' }}
        >
          {site}
        </span>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
    },
  );
}
