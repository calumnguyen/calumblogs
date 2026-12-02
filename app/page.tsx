import { allProjects } from "contentlayer/generated";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { HomeClient } from "@/components/home/home-client";
import { isLiterary, sortWritings, toWritingSummary } from "@/lib/writings";
import {
  siteConfig,
  generateOrganizationSchema,
  generateWebSiteSchema,
} from "@/lib/seo-config";
import { cookies } from "next/headers";
import { AUDIENCE_COOKIE, isAudience } from "@/lib/audience";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "memento-mori · Calum Nguyen",
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} · memento-mori`,
    description: siteConfig.description,
    url: siteConfig.url,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} · memento-mori`,
      },
    ],
  },
  twitter: {
    title: `${siteConfig.name} · memento-mori`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  alternates: {
    canonical: siteConfig.url,
  },
};

export default async function Home(): Promise<React.JSX.Element> {
  // The proxy already sent other paths to their own pages; here it's either
  // the welcome (no choice yet) or "show me everything".
  const saved = (await cookies()).get(AUDIENCE_COOKIE)?.value;
  const initialAudience = isAudience(saved) ? saved : null;

  const organizationSchema = generateOrganizationSchema();
  const websiteSchema = generateWebSiteSchema();

  const writings = sortWritings(
    allProjects
      .filter((p) => p.published !== false)
      .map(toWritingSummary)
      // Case studies live on /work; the technical archive on /about.
      .filter((w) => isLiterary(w.kind)),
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
        <HomeClient writings={writings} initialAudience={initialAudience} />
      </div>
      <SiteFooter />
    </div>
  );
}
