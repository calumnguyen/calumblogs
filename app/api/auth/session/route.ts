import { NextResponse } from "next/server";
import {
  VISITOR_COOKIE_NAME,
  getVisitorEmail,
  revokeCurrentSession,
  sessionCookieOptions,
} from "@/lib/visitor-auth";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const [email, author] = await Promise.all([
    getVisitorEmail(),
    isAdminAuthenticated(),
  ]);
  return NextResponse.json(
    { email, author },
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
