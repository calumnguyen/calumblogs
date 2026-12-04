import type { Metadata } from 'next';
import { ClaimAudience } from '@/components/audience/audience-provider';
import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { CrushGate } from '@/components/crush/crush-gate';
import { CrushRoom, type CrushListItem } from '@/components/crush/crush-room';
import { crushViewerFor, maskEmail } from '@/lib/crush-access';
import { getCrushSettings, hasCrushStorage, listCrushPieces } from '@/lib/crush-store';
import { orderPieces, readPieceSettings } from '@/lib/piece-settings';
import { getVisitorEmail } from '@/lib/visitor-auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'For you',
  description: 'You know who you are.',
  robots: { index: false, follow: false },
};

/** Crush pieces with the author's quick switches applied, in site order. */
async function crushLetters(includeHidden: boolean): Promise<CrushListItem[]> {
  const [pieces, settings] = await Promise.all([listCrushPieces(), readPieceSettings()]);
  const items = pieces.map((p) => {
    const hiddenSwitch = settings.hidden[p.slug];
    return {
      slug: p.slug,
      title: p.title,
      description: p.description,
      date: p.date,
      location: p.location,
      hidden: hiddenSwitch ?? !p.visible,
      featured: settings.featured[p.slug] ?? p.featured,
    };
  });
  return orderPieces(items, settings)
    .filter((p) => includeHidden || !p.hidden)
    .map(({ featured: _featured, ...rest }) => rest);
}

export default async function CrushPage(): Promise<React.JSX.Element> {
  const [email, settings] = await Promise.all([getVisitorEmail(), getCrushSettings().catch(() => null)]);
  const viewer = settings && hasCrushStorage() ? crushViewerFor(email, settings) : null;
  // Keep the entrance available during a storage outage, without showing private content.
  const letters = viewer ? await crushLetters(viewer.kind === 'author').catch(() => null) : null;

  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="crush" />
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        {viewer && settings && letters ? (
          <CrushRoom name={settings.name} preview={viewer.kind === 'author'} letters={letters} />
        ) : (
          <main className="crush-room relative flex flex-1 items-center px-4 py-12 sm:py-20">
            <CrushGate hint={!viewer && settings?.email ? maskEmail(settings.email) : null} />
          </main>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
