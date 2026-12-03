import { notFound, permanentRedirect } from "next/navigation";
import { allProjects } from "contentlayer/generated";
import { Mdx } from "@/app/components/mdx";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ReadingRoom } from "@/components/blog/reading-room";
import { isLiterary, toWritingSummary } from "@/lib/writings";
import { getPieceSettings, isVisible } from "@/lib/piece-settings";
import { siteWritings } from "@/lib/site-pieces";
import { caseStudyHref } from "@/lib/case-study-links";
import type { Metadata } from "next";

export const revalidate = 60;

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams(): { slug: string }[] {
  return allProjects
    .filter((p) => p.published !== false && p.kind !== "case-study")
    .map((p) => ({
      slug: p.slug,
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) {
    return { title: "Not Found" };
  }
  return {
    title: project.title,
    description: project.description,
  };
}

export default async function PostPage({
  params,
}: Props): Promise<React.JSX.Element> {
  const { slug } = await params;
  const project = allProjects.find((p) => p.slug === slug);

  const settings = await getPieceSettings();
  if (!project || !isVisible(project, settings)) {
    notFound();
  }

  // Case studies belong to the professional pages.
  if (project.kind === "case-study") {
    permanentRedirect(caseStudyHref(slug));
  }

  const allSummaries = await siteWritings(settings);
  const currentSummary =
    allSummaries.find((w) => w.slug === slug) ?? toWritingSummary(project);

  // Keep literary writings and the technical archive apart in Prev/Next.
  const literary = isLiterary(currentSummary.kind);
  const peerList = allSummaries.filter((w) =>
    literary ? isLiterary(w.kind) : w.kind === currentSummary.kind,
  );
  const currentIndex = peerList.findIndex((w) => w.slug === slug);

  const prevPost = currentIndex > 0 ? peerList[currentIndex - 1] : undefined;
  const nextPost =
    currentIndex >= 0 && currentIndex < peerList.length - 1
      ? peerList[currentIndex + 1]
      : undefined;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1">
        <ReadingRoom
          post={currentSummary}
          prevPost={prevPost}
          nextPost={nextPost}
          externalUrl={project.url}
          repository={project.repository}
        >
          <Mdx code={project.body.code} />
        </ReadingRoom>
      </div>
      <SiteFooter />
    </div>
  );
}
