import { NextResponse } from "next/server";
import {
  VISITOR_COOKIE_NAME,
  createSessionToken,
  safeNextPath,
  sessionCookieOptions,
  verifyMagicCode,
  verifyMagicLink,
} from "@/lib/visitor-auth";

/** GET ?token=…&next=… — the link from the email. */
export function GET(request: Request): NextResponse {
  const url = new URL(request.url);
  const next = safeNextPath(url.searchParams.get("next"));
  const result = verifyMagicLink(url.searchParams.get("token") ?? "");

  const target = new URL(next, url.origin);
  const flag =
    "email" in result
      ? "ok"
      : result.error.includes("already used")
        ? "used"
        : result.error.includes("newer key")
          ? "stale"
          : "expired";
  target.searchParams.set("signin", flag);
  const response = NextResponse.redirect(target);

  if ("email" in result) {
    response.cookies.set(
      VISITOR_COOKIE_NAME,
      createSessionToken(result.email),
      sessionCookieOptions,
    );
  }
  return response;
}

/** POST { challenge, code } — the 6-digit key typed on the site. */
export async function POST(request: Request): Promise<NextResponse> {
  let body: { challenge?: unknown; code?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.challenge !== "string" || typeof body.code !== "string") {
    return NextResponse.json({ error: "Missing key." }, { status: 400 });
  }

  const result = verifyMagicCode(body.challenge, body.code);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true, email: result.email });
  response.cookies.set(
    VISITOR_COOKIE_NAME,
    createSessionToken(result.email),
    sessionCookieOptions,
  );
  return response;
}
