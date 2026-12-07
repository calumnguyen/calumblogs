import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ReaderView } from "@/components/home/reader-view";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { siteLiterary, siteQuotes } from "@/lib/site-pieces";
import { getPieceSettings } from "@/lib/piece-settings";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/blogs" },
};

export default async function BlogsPage(): Promise<React.JSX.Element> {
  // Case studies live on /work; the technical archive on /about.
  const settings = await getPieceSettings();
  const [writings, quotes] = await Promise.all([siteLiterary(settings), siteQuotes(settings)]);

  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="reader" />
      <SiteHeader />
      <div className="flex-1">
        <ReaderView writings={writings} quotes={quotes} />
      </div>
      <SiteFooter />
    </div>
  );
}
