import { allProjects } from "contentlayer/generated";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ReaderView } from "@/components/home/reader-view";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { sortWritings, toWritingSummary } from "@/lib/writings";

export const revalidate = 60;

export default function BlogsPage(): React.JSX.Element {
  const writings = sortWritings(
    allProjects.filter((p) => p.published !== false).map(toWritingSummary),
  );

  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="reader" />
      <SiteHeader />
      <div className="flex-1">
        <ReaderView writings={writings} />
      </div>
      <SiteFooter />
    </div>
  );
}
