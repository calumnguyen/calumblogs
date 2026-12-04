import Link from "next/link";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { CaseStudyList } from "@/components/work/case-study-list";
import { allCaseStudies } from "@/lib/case-studies";
import { getPieceSettings } from "@/lib/piece-settings";
import { CASE_STUDIES_PATH } from "@/lib/case-study-links";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Case studies",
  description:
    "Operations case studies by Calum Nguyen: labor and overtime, sales and transactions, food safety.",
  alternates: { canonical: CASE_STUDIES_PATH },
};

export default async function CaseStudiesPage(): Promise<React.JSX.Element> {
  const items = allCaseStudies(await getPieceSettings());
  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="recruiter" />
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 sm:px-10 pt-8 sm:pt-14 pb-10">
        <Link
          href="/work"
          className="-ml-1 inline-flex items-center gap-1.5 px-1 py-2 text-sm transition-colors hover:text-[var(--ink)]"
          style={{ fontFamily: "var(--font-ui)", color: "var(--muted)" }}
        >
          ← Overview
        </Link>
        <header className="mt-6 mb-8 space-y-3">
          <p
            className="text-[13px] font-medium"
            style={{ fontFamily: "var(--font-ui)", color: "var(--accent)" }}
          >
            For professionals
          </p>
          <h1
            className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Case studies
          </h1>
          <p
            className="text-base sm:text-lg leading-relaxed"
            style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}
          >
            Real operating problems from the restaurant floor, with the numbers,
            the plan, and what changed.
          </p>
        </header>
        <CaseStudyList items={items} />
      </main>
      <SiteFooter />
    </div>
  );
}
