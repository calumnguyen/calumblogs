import { NextResponse } from "next/server";
import {
  VISITOR_COOKIE_NAME,
  getVisitorEmail,
  revokeCurrentSession,
  sessionCookieOptions,
} from "@/lib/visitor-auth";
import { deleteMessagesFor } from "@/lib/inbox-store";
import { isAuthorEmail } from "@/lib/admin-auth";
import { deleteReading } from "@/lib/reading-store";

export const dynamic = "force-dynamic";

/**
 * DELETE { confirm: "delete my account" } — erase this visitor's server-side
 * data (conversations and reading history) and end the session. Saved pieces and the name
 * live on the device and are cleared by the client.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  const email = await getVisitorEmail();
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (isAuthorEmail(email)) {
    return NextResponse.json({ error: "The author account can’t be deleted here." }, { status: 403 });
  }

  let raw: { confirm?: unknown };
  try {
    raw = (await request.json()) as typeof raw;
  } catch {
    raw = {};
  }
  if (typeof raw.confirm !== "string" || raw.confirm.trim().toLowerCase() !== "delete my account") {
    return NextResponse.json({ error: "Type “delete my account” to confirm." }, { status: 400 });
  }

  try {
    await deleteMessagesFor(email);
    await deleteReading(email);
  } catch (error) {
    console.error("[account] delete failed", error);
    return NextResponse.json({ error: "Couldn’t delete right now. Try again." }, { status: 502 });
  }
  await revokeCurrentSession();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(VISITOR_COOKIE_NAME, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
