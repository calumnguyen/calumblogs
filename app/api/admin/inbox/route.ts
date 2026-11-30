import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { inboxStorage, listMessages } from "@/lib/inbox-store";

export const dynamic = "force-dynamic";

/** GET — every message from the contact form, newest first. Author only. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }
  try {
    const messages = await listMessages();
    return NextResponse.json(
      { messages, storage: inboxStorage() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[inbox] list failed", error);
    return NextResponse.json({ error: "Couldn’t open the inbox." }, { status: 502 });
  }
}
