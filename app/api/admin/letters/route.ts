import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { normalizeEmail } from "@/lib/visitor-auth";
import { hasSubscriberStorage, listSent, listSubscribers, removeSubscriber } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

/** GET: subscribers and sent letters. Author only. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  if (!hasSubscriberStorage()) {
    return NextResponse.json({ error: "Letters aren’t set up yet." }, { status: 503 });
  }
  const [subscribers, sent] = await Promise.all([listSubscribers(), listSent()]);
  return NextResponse.json({ subscribers, sent }, { headers: { "Cache-Control": "no-store" } });
}

/** DELETE ?email= — take someone off the list. */
export async function DELETE(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  const email = normalizeEmail(new URL(request.url).searchParams.get("email"));
  if (!email) return NextResponse.json({ error: "Which email?" }, { status: 400 });
  try {
    await removeSubscriber(email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[letters] remove", error);
    return NextResponse.json({ error: "Couldn’t remove them. Try again." }, { status: 500 });
  }
}
