import { allProjects } from "contentlayer/generated";
import { NextResponse } from "next/server";
import { currentCrushViewer } from "@/lib/crush-access";
import { getCrushPiece } from "@/lib/crush-store";
import { readPieceSettings } from "@/lib/piece-settings";
import { CRUSH_READING_PREFIX } from "@/lib/reading-history";
import { listReading, saveReading } from "@/lib/reading-store";
import { readJsonObject } from "@/lib/request-guards";
import { getVisitorEmail } from "@/lib/visitor-auth";
import { isLiterary, toWritingSummary } from "@/lib/writings";

const writings = new Set(
  allProjects
    .map(toWritingSummary)
    .filter((piece) => isLiterary(piece.kind))
    .map((piece) => piece.slug),
);
const headers = { "Cache-Control": "private, no-store" };

/** A crush letter counts only for the crush or Calum, and only if this viewer may open it. */
async function isCrushLetterFor(key: string): Promise<boolean> {
  if (!key.startsWith(CRUSH_READING_PREFIX)) return false;
  const viewer = await currentCrushViewer();
  if (!viewer) return false;
  const [piece, switches] = await Promise.all([
    getCrushPiece(key.slice(CRUSH_READING_PREFIX.length)),
    readPieceSettings(),
  ]);
  if (!piece) return false;
  const hidden = switches.hidden[piece.slug] ?? !piece.visible;
  return viewer.kind === "author" || !hidden;
}

export async function GET(): Promise<NextResponse> {
  const email = await getVisitorEmail();
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401, headers });
  try {
    return NextResponse.json({ email, history: await listReading(email) }, { headers });
  } catch {
    return NextResponse.json({ error: "Reading history is unavailable." }, { status: 503, headers });
  }
}

export async function PUT(request: Request): Promise<NextResponse> {
  const email = await getVisitorEmail();
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401, headers });
  const body = await readJsonObject(request).catch(() => null);
  if (
    body?.email !== email ||
    typeof body.slug !== "string" ||
    typeof body.progress !== "number" ||
    !Number.isInteger(body.progress) ||
    body.progress < 1 ||
    body.progress > 100
  ) {
    return NextResponse.json({ error: "Invalid reading progress." }, { status: 400, headers });
  }
  const known = writings.has(body.slug) || (await isCrushLetterFor(body.slug).catch(() => false));
  if (!known) return NextResponse.json({ error: "Invalid reading progress." }, { status: 400, headers });
  try {
    const entry = await saveReading(email, body.slug, body.progress);
    return NextResponse.json({ entry }, { headers });
  } catch {
    return NextResponse.json({ error: "Couldn’t save reading progress." }, { status: 503, headers });
  }
}
