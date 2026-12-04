import { allProjects, type Project } from "contentlayer/generated";
import { estimateReadingMinutes } from "@/lib/writings";
import type { CaseStudySummary } from "@/lib/case-study-links";
import {
  EMPTY_SETTINGS,
  isFeatured,
  isVisible,
  orderPieces,
  type PieceSettings,
} from "@/lib/piece-settings";

function isCaseStudy(p: Project, s: PieceSettings): boolean {
  return p.kind === "case-study" && isVisible(p, s);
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

/** Visible case studies in site order (featured, then manual order, then newest). */
export function allCaseStudies(settings: PieceSettings = EMPTY_SETTINGS): CaseStudySummary[] {
  const featured = new Set(allProjects.filter((p) => isFeatured(p, settings)).map((p) => p.slug));
  return orderPieces(
    allProjects
      .filter((p) => isCaseStudy(p, settings))
      .map((p) => ({ ...toSummary(p), featured: featured.has(p.slug) })),
    settings,
  ).map(({ featured: _featured, ...summary }) => summary);
}

export function findCaseStudy(
  slug: string,
  settings: PieceSettings = EMPTY_SETTINGS,
): { doc: Project; summary: CaseStudySummary } | null {
  const doc = allProjects.find((p) => p.slug === slug && isCaseStudy(p, settings));
  return doc ? { doc, summary: toSummary(doc) } : null;
}
