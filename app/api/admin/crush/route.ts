import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { cleanCrushSettings, getCrushSettings, hasCrushStorage, saveCrushSettings } from "@/lib/crush-store";

export const dynamic = "force-dynamic";

/** GET: who the crush corner is for and its three answers. Author only. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  return NextResponse.json(
    { settings: await getCrushSettings(), available: hasCrushStorage() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** PUT { settings } */
export async function PUT(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  if (!hasCrushStorage()) {
    return NextResponse.json({ error: "Connect Redis to set this up." }, { status: 503 });
  }
  let body: { settings?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const settings = cleanCrushSettings(body.settings);
  if (!settings) {
    return NextResponse.json({ error: "Check the email, month and city." }, { status: 400 });
  }
  try {
    await saveCrushSettings(settings);
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("[crush] Could not save settings", error);
    return NextResponse.json({ error: "Couldn’t save that. Try again." }, { status: 500 });
  }
}
