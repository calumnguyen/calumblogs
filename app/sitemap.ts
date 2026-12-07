import { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo-config";
import { allCaseStudies } from "@/lib/case-studies";
import { getPieceSettings } from "@/lib/piece-settings";
import { CASE_STUDIES_PATH, caseStudyHref } from "@/lib/case-study-links";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;
  
  // Get current date for lastModified
  const currentDate = new Date();
  
  return [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/work`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
    },
    {
      url: `${baseUrl}/csuite`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...["/activism", "/privacy", "/support"].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: currentDate,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    {
      url: `${baseUrl}/accessibility`,
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}${CASE_STUDIES_PATH}`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...allCaseStudies(await getPieceSettings()).map((c) => ({
      url: `${baseUrl}${caseStudyHref(c.slug)}`,
      lastModified: c.date ? new Date(c.date) : currentDate,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
