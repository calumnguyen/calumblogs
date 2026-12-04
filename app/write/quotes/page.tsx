import type { Metadata } from "next";
import { allProjects } from "contentlayer/generated";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { QuotesManager, type QuotePiece } from "@/components/write/quotes-manager";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { authorAccess } from "@/lib/author-gate";
import { getPieceSettings, isVisible } from "@/lib/piece-settings";
import { hasQuoteStorage } from "@/lib/quote-store";
import { isLiterary, toWritingSummary } from "@/lib/writings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quotes · Author Room",
  robots: { index: false, follow: false },
};

/** Notes and poems a quote can link to, newest first. */
async function quotePieces(): Promise<QuotePiece[]> {
  const settings = await getPieceSettings();
  return allProjects
    .filter((p) => isLiterary(toWritingSummary(p).kind))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .map((p) => ({ slug: p.slug, title: p.title, hidden: !isVisible(p, settings) }));
}

export default async function AuthorQuotesPage(): Promise<React.JSX.Element> {
  const access = await authorAccess();
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        {access === "author" ? (
          <QuotesManager available={hasQuoteStorage()} pieces={await quotePieces()} />
        ) : (
          <SignInPrompt />
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
