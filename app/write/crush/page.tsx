import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { CrushManager } from "@/components/write/crush-manager";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { authorAccess } from "@/lib/author-gate";
import { getCrushSettings, hasCrushStorage, listCrushPieces } from "@/lib/crush-store";
import { getPieceSettings } from "@/lib/piece-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Crush · Author Room",
  robots: { index: false, follow: false },
};

export default async function AuthorCrushPage(): Promise<React.JSX.Element> {
  const access = await authorAccess();
  let body: React.JSX.Element = <SignInPrompt />;
  if (access === "author") {
    const [settings, pieces, switches] = await Promise.all([getCrushSettings(), listCrushPieces(), getPieceSettings()]);
    body = (
      <CrushManager
        available={hasCrushStorage()}
        initial={settings}
        pieces={pieces.map((p) => ({
          slug: p.slug,
          title: p.title,
          date: p.date,
          hidden: switches.hidden[p.slug] ?? !p.visible,
          featured: switches.featured[p.slug] ?? p.featured,
        }))}
      />
    );
  }
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">{body}</div>
      <SiteFooter />
    </div>
  );
}
