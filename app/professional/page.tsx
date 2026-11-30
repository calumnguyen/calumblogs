import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { DossierView } from "@/components/about/dossier-view";
import { allCaseStudies } from "@/lib/case-studies";
import { generateBreadcrumbSchema } from "@/lib/seo-config";

export default function ProfessionalPage(): React.JSX.Element {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Professional Experience", url: "/professional" },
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
        <DossierView initialTab="experience" caseStudies={allCaseStudies()} />
      </div>
      <SiteFooter />
    </div>
  );
}
