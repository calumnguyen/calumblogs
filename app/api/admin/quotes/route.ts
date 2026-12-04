import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { cleanQuotes, getQuotes, hasQuoteStorage, saveQuotes } from "@/lib/quote-store";

export const dynamic = "force-dynamic";

/** GET: the rotating lines, in order. Author only. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  return NextResponse.json({ quotes: await getQuotes(), available: hasQuoteStorage() });
}

/** PUT { quotes } saves the whole list (add, edit, delete and order in one). */
export async function PUT(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  if (!hasQuoteStorage()) {
    return NextResponse.json({ error: "Connect Redis to manage quotes from here." }, { status: 503 });
  }
  let body: { quotes?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!Array.isArray(body.quotes)) return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  const quotes = cleanQuotes(body.quotes);
  if (quotes.length !== body.quotes.length) {
    return NextResponse.json({ error: "Each quote needs a line and a piece it comes from." }, { status: 400 });
  }

  try {
    const saved = await saveQuotes(quotes);
    // The welcome screen and the reading room show these lines.
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, quotes: saved });
  } catch (error) {
    console.error("[quotes] Could not save quotes", error);
    return NextResponse.json({ error: "Couldn’t save that. Try again." }, { status: 500 });
  }
}
