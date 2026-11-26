import { allProjects } from "contentlayer/generated";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { HomeClient } from "@/components/home/home-client";
import { sortWritings, toWritingSummary } from "@/lib/writings";

export const revalidate = 60;

export default function BlogsPage(): React.JSX.Element {
  const writings = sortWritings(
    allProjects.filter((p) => p.published !== false).map(toWritingSummary),
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1">
        <HomeClient writings={writings} />
      </div>
      <SiteFooter />
    </div>
  );
}
