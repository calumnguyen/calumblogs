import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { SavedList } from "@/components/account/saved-list";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Pieces you saved.",
  robots: { index: false, follow: false },
};

export default function SavedPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <SavedList />
      <SiteFooter />
    </div>
  );
}
