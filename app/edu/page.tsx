import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { DossierView } from "@/components/about/dossier-view";
import { allCaseStudies } from "@/lib/case-studies";
import { getPieceSettings } from "@/lib/piece-settings";
import { generateBreadcrumbSchema } from "@/lib/seo-config";

export default async function EduPage(): Promise<React.JSX.Element> {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Education Experience", url: "/edu" },
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <SiteHeader />
      <div className="flex-1">
        <DossierView initialTab="education" caseStudies={allCaseStudies(await getPieceSettings())} />
      </div>
      <SiteFooter />
    </div>
  );
}
