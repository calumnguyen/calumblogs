import { allProjects } from "contentlayer/generated";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { HomeClient } from "@/components/home/home-client";
import { sortWritings, toWritingSummary } from "@/lib/writings";
import {
  siteConfig,
  generateOrganizationSchema,
  generateWebSiteSchema,
} from "@/lib/seo-config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "memento-mori · Calum Nguyen",
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} — memento-mori`,
    description: siteConfig.description,
    url: siteConfig.url,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — memento-mori`,
      },
    ],
  },
  twitter: {
    title: `${siteConfig.name} — memento-mori`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  alternates: {
    canonical: siteConfig.url,
  },
};

export default function Home(): React.JSX.Element {
  const organizationSchema = generateOrganizationSchema();
  const websiteSchema = generateWebSiteSchema();

  const writings = sortWritings(
    allProjects.filter((p) => p.published !== false).map(toWritingSummary),
  );

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <SiteHeader />
      <div className="flex-1">
        <HomeClient writings={writings} />
      </div>
      <SiteFooter />
    </div>
  );
}
