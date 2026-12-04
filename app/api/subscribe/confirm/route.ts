import { NextResponse } from "next/server";
import { getSubscriber, putSubscriber, readSubscriberToken } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

/** GET ?token — the link in the confirm email. */
export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const email = readSubscriberToken("confirm", url.searchParams.get("token") ?? "");
  const done = new URL("/subscribe", url.origin);
  if (!email) {
    done.searchParams.set("done", "invalid");
    return NextResponse.redirect(done);
  }
  try {
    const existing = await getSubscriber(email);
    const now = Date.now();
    await putSubscriber({
      email,
      confirmed: true,
      createdAt: existing?.createdAt ?? now,
      confirmedAt: existing?.confirmedAt ?? now,
    });
    done.searchParams.set("done", "confirmed");
  } catch (error) {
    console.error("[subscribe] confirm", error);
    done.searchParams.set("done", "error");
  }
  return NextResponse.redirect(done);
}
