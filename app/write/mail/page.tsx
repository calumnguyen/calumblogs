import type { Metadata } from 'next';
import { allProjects } from 'contentlayer/generated';
import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { MailManager, type MailPiece } from '@/components/write/mail-manager';
import { SignInPrompt } from '@/components/write/sign-in-prompt';
import { authorAccess } from '@/lib/author-gate';
import { piecePath } from '@/lib/case-study-links';
import { isMailConfigured } from '@/lib/mailer';
import { getPieceSettings, isVisible } from '@/lib/piece-settings';
import { siteConfig } from '@/lib/seo-config';
import { hasSubscriberStorage, listSent, listSubscribers } from '@/lib/subscribers';
import { toWritingSummary } from '@/lib/writings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mail · Author Room',
  robots: { index: false, follow: false },
};

/** Public pieces a letter can point to, newest first. */
async function mailPieces(origin: string): Promise<MailPiece[]> {
  const settings = await getPieceSettings();
  return allProjects
    .filter((p) => isVisible(p, settings))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
    .map((p) => {
      const summary = toWritingSummary(p);
      return {
        slug: p.slug,
        title: p.title,
        kind: summary.kind,
        excerpt: (summary.excerpt ?? summary.description).trim(),
        url: `${origin}${piecePath(summary.kind, p.slug)}`,
      };
    });
}

export default async function AuthorMailPage(): Promise<React.JSX.Element> {
  const access = await authorAccess();
  let body: React.JSX.Element = <SignInPrompt />;
  if (access === 'author') {
    const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url).replace(/\/+$/, '');
    const available = hasSubscriberStorage();
    const [pieces, subscribers, sent] = await Promise.all([
      mailPieces(origin),
      available ? listSubscribers() : [],
      available ? listSent() : [],
    ]);
    body = (
      <MailManager
        available={available}
        mailReady={isMailConfigured()}
        siteUrl={origin}
        pieces={pieces}
        subscribers={subscribers}
        sent={sent}
      />
    );
  }
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">{body}</div>
      <SiteFooter />
    </div>
  );
}
