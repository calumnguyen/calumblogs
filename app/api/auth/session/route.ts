import { NextResponse } from "next/server";
import {
  VISITOR_COOKIE_NAME,
  getVisitorEmail,
  revokeCurrentSession,
  sessionCookieOptions,
} from "@/lib/visitor-auth";
import { isAuthorEmail } from "@/lib/admin-auth";
import { getCrushSettings } from "@/lib/crush-store";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const email = await getVisitorEmail();
  const author = isAuthorEmail(email);
  // The crush's account comes with their name already filled in.
  const crush = email ? await getCrushSettings() : null;
  const crushName = crush?.email && crush.email === email && crush.name ? crush.name : undefined;
  return NextResponse.json(
    { email, author, crushName },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(): Promise<NextResponse> {
  await revokeCurrentSession();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(VISITOR_COOKIE_NAME, "", {
    ...sessionCookieOptions,
    maxAge: 0,
  });
  return response;
}
