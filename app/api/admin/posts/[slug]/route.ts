import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { postAsDraft } from "@/lib/author-posts";
import { getCrushPiece } from "@/lib/crush-store";
import { getPieceSettings } from "@/lib/piece-settings";

export const dynamic = "force-dynamic";

/** GET — a published piece as editable draft fields. Author only. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }
  const { slug } = await params;
  const crush = postAsDraft(slug) ? null : await getCrushPiece(slug);
  const found =
    postAsDraft(slug) ??
    (crush
      ? {
          title: crush.title,
          body: crush.body,
          kind: "crush" as const,
          lang: crush.lang,
          location: crush.location,
          date: crush.date,
          align: crush.align,
          featured: crush.featured,
          visible: crush.visible,
          slug: crush.slug,
          description: crush.description,
          editingSlug: crush.slug,
        }
      : null);
  if (!found) {
    return NextResponse.json({ error: "No piece with that slug." }, { status: 404 });
  }
  // Show the switches as they are on the site right now.
  const settings = await getPieceSettings();
  const draft = {
    ...found,
    featured: settings.featured[slug] ?? found.featured,
    visible: settings.hidden[slug] === undefined ? found.visible : !settings.hidden[slug],
  };
  return NextResponse.json({ draft }, { headers: { "Cache-Control": "no-store" } });
}
