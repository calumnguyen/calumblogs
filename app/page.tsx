import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { HomeClient } from "@/components/home/home-client";
import {
  siteConfig,
  professionalShareImage,
  generateWebSiteSchema,
} from "@/lib/seo-config";
import { cookies } from "next/headers";
import { AUDIENCE_COOKIE, isAudience } from "@/lib/audience";
import { siteQuotes } from "@/lib/site-pieces";
import type { Metadata } from "next";

const title = "Calum Nguyen | Web Engineering & Operations";
const description =
  "Calum Nguyen, CTO at Lumina Trading LLC, builds web platforms and internal tools for small companies. Explore his work in engineering and operations.";

export const metadata: Metadata = {
  title,
  description,
  keywords: null,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title,
    description,
    url: siteConfig.url,
    images: [professionalShareImage],
  },
  twitter: {
    card: "summary",
    title,
    description,
    images: [professionalShareImage],
  },
  alternates: {
    canonical: siteConfig.url,
  },
};

export default async function Home(): Promise<React.JSX.Element> {
  // The proxy already sent anyone who chose a path to its page; this is the
  // welcome for first-time visitors.
  const saved = (await cookies()).get(AUDIENCE_COOKIE)?.value;
  const initialAudience = isAudience(saved) ? saved : null;

  const websiteSchema = generateWebSiteSchema(description);

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <SiteHeader />
      <div className="flex-1">
        <HomeClient initialAudience={initialAudience} quotes={initialAudience ? [] : await siteQuotes()} />
      </div>
      <SiteFooter />
    </div>
  );
}
