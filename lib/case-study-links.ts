/** Client-safe: where a piece lives on the site, by kind. */

export const CASE_STUDIES_PATH = '/work/case-studies';

export interface CaseStudySummary {
  slug: string;
  title: string;
  /** "Lee's Sandwiches" from "Lee's Sandwiches on Food Safety Assessment". */
  company: string;
  /** "Food Safety Assessment" */
  topic: string;
  description: string;
  date?: string;
  year: string;
  minutes: number;
  url?: string;
  /** Pinned to the top of the list. */
  featured?: boolean;
}

export function caseStudyHref(slug: string): string {
  return `${CASE_STUDIES_PATH}/${slug}`;
}

/** The public address of any piece, given its kind. */
export function piecePath(kind: string, slug: string): string {
  if (kind === 'crush') return `/crush/${slug}`;
  return kind === 'case-study' ? caseStudyHref(slug) : `/blogs/${slug}`;
}
