import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { CrushManager } from "@/components/write/crush-manager";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { authorAccess } from "@/lib/author-gate";
import { getCrushSettings, hasCrushStorage, listCrushPieces } from "@/lib/crush-store";
import { getPieceSettings } from "@/lib/piece-settings";
import { crushReadingKey, type ReadingHistory } from "@/lib/reading-history";
import { listReading } from "@/lib/reading-store";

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
    // What the crush has opened, from their own reading history, so Calum can see it here.
    const theirs: ReadingHistory = settings.email ? await listReading(settings.email).catch(() => ({})) : {};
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
          reading: theirs[crushReadingKey(p.slug)] ?? null,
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
