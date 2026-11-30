import { allProjects, type Project } from "contentlayer/generated";
import { estimateReadingMinutes } from "@/lib/writings";
import type { CaseStudySummary } from "@/lib/case-study-links";

function isCaseStudy(p: Project): boolean {
  return p.kind === "case-study" && p.published !== false;
}

function split(title: string): { company: string; topic: string } {
  const match = /^(.+?)\s+on\s+(.+)$/.exec(title);
  return match?.[1] && match[2]
    ? { company: match[1], topic: match[2] }
    : { company: "", topic: title };
}

function toSummary(p: Project): CaseStudySummary {
  const { company, topic } = split(p.title);
  return {
    slug: p.slug,
    title: p.title,
    company,
    topic,
    description: p.description,
    date: p.date,
    year: p.date ? p.date.slice(0, 4) : "",
    minutes: estimateReadingMinutes(p.body.raw),
    url: p.url,
  };
}

/** Published case studies, newest first. */
export function allCaseStudies(): CaseStudySummary[] {
  return allProjects
    .filter(isCaseStudy)
    .map(toSummary)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function findCaseStudy(
  slug: string,
): { doc: Project; summary: CaseStudySummary } | null {
  const doc = allProjects.find((p) => p.slug === slug && isCaseStudy(p));
  return doc ? { doc, summary: toSummary(doc) } : null;
}
