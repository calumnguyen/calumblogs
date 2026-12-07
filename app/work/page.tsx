import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { ClaimAudience } from '@/components/audience/audience-provider';
import { RecruiterView } from '@/components/home/recruiter-view';
import { professionalShareImage, siteConfig } from '@/lib/seo-config';
import type { Metadata } from 'next';

const title = 'Restaurant Operations & Team Leadership';
const description =
  'Explore Calum Nguyen’s work as a restaurant general manager, from profit and loss and team training to case studies on labor costs and food safety.';
const shareTitle = `${title} | ${siteConfig.name}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: null,
  alternates: { canonical: '/work' },
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    url: '/work',
    title: shareTitle,
    description,
    images: [professionalShareImage],
  },
  twitter: { card: 'summary', title: shareTitle, description, images: [professionalShareImage] },
};

export default function WorkPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="recruiter" />
      <SiteHeader />
      <div className="flex-1">
        <RecruiterView />
      </div>
      <SiteFooter />
    </div>
  );
}
