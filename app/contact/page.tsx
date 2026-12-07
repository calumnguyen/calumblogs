import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { ContactPanel } from '@/components/contact/contact-panel';
import type { Metadata } from 'next';
import { findSharedPiece } from '@/lib/site-pieces';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send Calum Nguyen a private message and read his replies in your inbox on this website.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ piece?: string | string[] }>;
}): Promise<React.JSX.Element> {
  // "Write back to Calum" on a piece links here with ?piece=<slug>.
  const piece = await findSharedPiece((await searchParams).piece);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1">
        <ContactPanel piece={piece} />
      </div>
      <SiteFooter />
    </div>
  );
}
