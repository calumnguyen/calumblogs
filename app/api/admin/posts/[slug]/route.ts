import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { postAsDraft } from "@/lib/author-posts";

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
  const draft = postAsDraft(slug);
  if (!draft) {
    return NextResponse.json({ error: "No piece with that slug." }, { status: 404 });
  }
  return NextResponse.json({ draft }, { headers: { "Cache-Control": "no-store" } });
}
