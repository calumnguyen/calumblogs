import { notFound } from "next/navigation";
import { allProjects } from "contentlayer/generated";
import { Mdx } from "@/app/components/mdx";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ReadingRoom } from "@/components/blog/reading-room";
import { sortWritings, toWritingSummary } from "@/lib/writings";
import type { Metadata } from "next";

export const revalidate = 60;

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams(): { slug: string }[] {
  return allProjects
    .filter((p) => p.published !== false)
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

  if (!project) {
    notFound();
  }

  const allSummaries = sortWritings(
    allProjects.filter((p) => p.published !== false).map(toWritingSummary),
  );
  const currentSummary =
    allSummaries.find((w) => w.slug === slug) ?? toWritingSummary(project);

  // Keep literary writings and technical archive strictly separated in Prev/Next
  const isArchive = currentSummary.kind === "archive";
  const peerList = allSummaries.filter((w) =>
    isArchive ? w.kind === "archive" : w.kind !== "archive",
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
