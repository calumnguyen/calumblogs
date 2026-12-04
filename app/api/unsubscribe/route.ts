import { NextResponse } from "next/server";
import { readSubscriberToken, removeSubscriber } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

/**
 * POST — leave the list. Takes { token } from the unsubscribe page, or
 * ?token= from a mail app's one-click button (RFC 8058). Only POST, so link
 * scanners that open every URL in an email can't unsubscribe anyone.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let token = new URL(request.url).searchParams.get("token") ?? "";
  if (!token && request.headers.get("content-type")?.includes("application/json")) {
    try {
      const body = (await request.json()) as { token?: unknown };
      if (typeof body.token === "string") token = body.token;
    } catch {
      // fall through
    }
  }
  const email = readSubscriberToken("unsubscribe", token);
  if (!email) return NextResponse.json({ error: "That link isn’t valid." }, { status: 400 });
  try {
    await removeSubscriber(email);
  } catch (error) {
    console.error("[unsubscribe]", error);
    return NextResponse.json({ error: "Couldn’t do that right now. Try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
