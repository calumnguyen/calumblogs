import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { DossierView } from "@/components/about/dossier-view";
import { allCaseStudies } from "@/lib/case-studies";
import { getPieceSettings } from "@/lib/piece-settings";
import { professionalShareImage, siteConfig } from "@/lib/seo-config";
import type { Metadata } from "next";

const title = "Professional Background & Education";
const description =
  "Calum Nguyen’s career in restaurant management, including El Pollo Loco and Lee’s Sandwiches, his education at USC, and his technology projects.";
const shareTitle = `${title} | ${siteConfig.name}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: null,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    url: "/about",
    title: shareTitle,
    description,
    images: [professionalShareImage],
  },
  twitter: { card: "summary", title: shareTitle, description, images: [professionalShareImage] },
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
