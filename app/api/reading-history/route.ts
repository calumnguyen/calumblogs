import { allProjects } from "contentlayer/generated";
import { NextResponse } from "next/server";
import { listReading, saveReading } from "@/lib/reading-store";
import { readJsonObject } from "@/lib/request-guards";
import { getVisitorEmail } from "@/lib/visitor-auth";
import { isLiterary, toWritingSummary } from "@/lib/writings";

const writings = new Set(allProjects.map(toWritingSummary).filter((piece) => isLiterary(piece.kind)).map((piece) => piece.slug));
const headers = { "Cache-Control": "private, no-store" };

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
    !writings.has(body.slug) ||
    typeof body.progress !== "number" ||
    !Number.isInteger(body.progress) ||
    body.progress < 1 ||
    body.progress > 100
  ) {
    return NextResponse.json({ error: "Invalid reading progress." }, { status: 400, headers });
  }
  try {
    const entry = await saveReading(email, body.slug, body.progress);
    return NextResponse.json({ entry }, { headers });
  } catch {
    return NextResponse.json({ error: "Couldn’t save reading progress." }, { status: 503, headers });
  }
}
