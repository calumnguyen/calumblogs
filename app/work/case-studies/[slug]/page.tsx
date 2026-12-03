import { notFound } from "next/navigation";
import { Mdx } from "@/app/components/mdx";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { CaseStudyArticle } from "@/components/work/case-study-article";
import { allCaseStudies, findCaseStudy } from "@/lib/case-studies";
import { getPieceSettings } from "@/lib/piece-settings";
import { caseStudyHref } from "@/lib/case-study-links";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): { slug: string }[] {
  return allCaseStudies().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = findCaseStudy(slug);
  if (!found) return { title: "Not Found" };
  return {
    title: `${found.summary.topic} · Case study`,
    description: found.summary.description,
    alternates: { canonical: caseStudyHref(slug) },
  };
}

export default async function CaseStudyPage({ params }: Props): Promise<React.JSX.Element> {
  const { slug } = await params;
  const settings = await getPieceSettings();
  const found = findCaseStudy(slug, settings);
  if (!found) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="recruiter" />
      <SiteHeader />
      <div className="flex-1">
        <CaseStudyArticle study={found.summary} others={allCaseStudies(settings)}>
          <Mdx code={found.doc.body.code} />
        </CaseStudyArticle>
      </div>
      <SiteFooter />
    </div>
  );
}
