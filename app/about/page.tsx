import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { DossierView } from "@/components/about/dossier-view";
import { allCaseStudies } from "@/lib/case-studies";
import { getPieceSettings } from "@/lib/piece-settings";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About & Dossier",
  description:
    "Education at USC, professional experience, and web engineering projects by Calum Nguyen.",
};

export default async function AboutPage(): Promise<React.JSX.Element> {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1">
        <DossierView initialTab="overview" caseStudies={allCaseStudies(await getPieceSettings())} />
      </div>
      <SiteFooter />
    </div>
  );
}
