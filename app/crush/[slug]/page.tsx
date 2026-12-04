import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { CrushLetter } from "@/components/crush/crush-letter";
import { crushViewerFor } from "@/lib/crush-access";
import { getCrushPiece, getCrushSettings } from "@/lib/crush-store";
import { getPieceSettings } from "@/lib/piece-settings";
import { getVisitorEmail } from "@/lib/visitor-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "For you",
  robots: { index: false, follow: false },
};

export default async function CrushLetterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<React.JSX.Element> {
  const { slug } = await params;
  const [email, settings] = await Promise.all([getVisitorEmail(), getCrushSettings()]);
  const viewer = crushViewerFor(email, settings);
  // Strangers get the door, not a hint that this letter exists.
  if (!viewer) redirect("/crush");

  const [piece, switches] = await Promise.all([getCrushPiece(slug), getPieceSettings()]);
  if (!piece) notFound();
  const hiddenSwitch = switches.hidden[piece.slug];
  const hidden = hiddenSwitch ?? !piece.visible;
  if (hidden && viewer.kind !== "author") notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        <CrushLetter
          piece={{
            slug: piece.slug,
            title: piece.title,
            body: piece.body,
            date: piece.date,
            location: piece.location,
            align: piece.align,
            hidden,
          }}
          name={settings.name}
          preview={viewer.kind === "author"}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
