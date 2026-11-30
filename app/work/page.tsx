import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { ClaimAudience } from '@/components/audience/audience-provider';
import { RecruiterView } from '@/components/home/recruiter-view';
import { allCaseStudies } from '@/lib/case-studies';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Calum Nguyen — systems, operations and web engineering for small companies. Experience, skills, projects, and a direct line to reach him.',
  alternates: { canonical: '/work' },
};

export default function WorkPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="recruiter" />
      <SiteHeader />
      <div className="flex-1">
        <RecruiterView caseStudies={allCaseStudies()} />
      </div>
      <SiteFooter />
    </div>
  );
}
