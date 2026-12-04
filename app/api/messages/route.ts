import { NextResponse } from "next/server";
import { getVisitorEmail } from "@/lib/visitor-auth";
import { listMessagesFor } from "@/lib/inbox-store";
import { toVisitorThread } from "@/lib/thread-view";

export const dynamic = "force-dynamic";

/** GET — the signed-in visitor's conversations with Calum. */
export async function GET(): Promise<NextResponse> {
  const email = await getVisitorEmail();
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  try {
    const threads = (await listMessagesFor(email)).map(toVisitorThread);
    return NextResponse.json({ threads }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[messages] list failed", error);
    return NextResponse.json({ error: "Couldn’t load your messages." }, { status: 502 });
  }
}
