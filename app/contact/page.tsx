import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { ContactPanel } from '@/components/contact/contact-panel';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Write to Calum Nguyen directly, or find him on LinkedIn and GitHub.',
};

export default function ContactPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1">
        <ContactPanel title="Say hello" />
      </div>
      <SiteFooter />
    </div>
  );
}
