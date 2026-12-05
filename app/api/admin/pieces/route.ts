import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { allProjects } from "contentlayer/generated";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listCrushPieces } from "@/lib/crush-store";
import { getPieceSettings, hasPieceStorage, savePieceSettings } from "@/lib/piece-settings";

export const dynamic = "force-dynamic";

const siteSlugs = allProjects.map((p) => p.slug);

/** Site pieces and crush letters: both are switched from the same list. */
async function knownSlugs(): Promise<Set<string>> {
  const crush = await listCrushPieces().catch(() => []);
  return new Set([...siteSlugs, ...crush.map((p) => p.slug)]);
}

/** GET — the quick switches. Author only. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  return NextResponse.json({ settings: await getPieceSettings(), available: hasPieceStorage() });
}

/**
 * PATCH { slug, featured?, visible? } flips a switch for one piece.
 * PATCH { order: string[] } saves the manual order. Takes effect at once.
 */
export async function PATCH(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  if (!hasPieceStorage()) {
    return NextResponse.json({ error: "Connect Redis to switch pieces from here." }, { status: 503 });
  }
  let body: { slug?: unknown; featured?: unknown; visible?: unknown; order?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const [current, known] = await Promise.all([getPieceSettings(), knownSlugs()]);
  const next = { featured: { ...current.featured }, hidden: { ...current.hidden }, order: [...current.order] };

  if (Array.isArray(body.order)) {
    const order = body.order.filter((s): s is string => typeof s === "string" && known.has(s));
    next.order = [...new Set(order)];
  } else if (typeof body.slug === "string" && known.has(body.slug)) {
    if (typeof body.featured === "boolean") next.featured[body.slug] = body.featured;
    if (typeof body.visible === "boolean") next.hidden[body.slug] = !body.visible;
  } else {
    return NextResponse.json({ error: "Nothing to change." }, { status: 400 });
  }

  try {
    await savePieceSettings(next);
  } catch (error) {
    console.error("[pieces] Could not save piece settings", error);
    return NextResponse.json({ error: "Couldn’t save that. Try again." }, { status: 500 });
  }
  // Every list and page reads these switches; refresh them all.
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, settings: next });
}
