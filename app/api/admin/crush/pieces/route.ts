import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { allProjects } from "contentlayer/generated";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { forgetPieceSwitches } from "@/lib/piece-settings";
import {
  cleanCrushPiece,
  deleteCrushPiece,
  getCrushPiece,
  hasCrushStorage,
  saveCrushPiece,
} from "@/lib/crush-store";

export const dynamic = "force-dynamic";

/**
 * POST { piece, overwrite } — saves a "For crush" piece. It goes to private
 * storage, not the public repo, so it never shows anywhere but /crush.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  if (!hasCrushStorage()) {
    return NextResponse.json({ error: "Connect Redis to publish crush pieces." }, { status: 503 });
  }
  let body: { piece?: unknown; overwrite?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const piece = cleanCrushPiece(body.piece);
  if (!piece) return NextResponse.json({ error: "That piece can’t be saved as is." }, { status: 400 });

  if (allProjects.some((p) => p.slug === piece.slug)) {
    return NextResponse.json(
      { error: `“${piece.slug}” is already a piece on the site. Pick another URL name.` },
      { status: 409 },
    );
  }
  try {
    const existing = await getCrushPiece(piece.slug);
    if (existing && body.overwrite !== true) {
      return NextResponse.json(
        { error: `“${piece.slug}” already exists. Pick another URL name, or edit that piece.` },
        { status: 409 },
      );
    }
    await saveCrushPiece({ ...piece, createdAt: existing?.createdAt ?? piece.createdAt });
    return NextResponse.json({ ok: true, updated: Boolean(existing) });
  } catch (error) {
    console.error("[crush] Could not save piece", error);
    return NextResponse.json({ error: "Couldn’t save that. Try again." }, { status: 500 });
  }
}

/** DELETE ?slug= */
export async function DELETE(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  try {
    const removed = await deleteCrushPiece(slug);
    if (removed) await forgetPieceSwitches(slug);
    return removed
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: "No crush piece with that name." }, { status: 404 });
  } catch (error) {
    console.error("[crush] Could not delete piece", error);
    return NextResponse.json({ error: "Couldn’t delete that. Try again." }, { status: 500 });
  }
}
