import { NextResponse } from "next/server";
import {
  authorEmail,
  authorRetryAfter,
  clearAuthorFailures,
  isAuthorPasscodeConfigured,
  recordAuthorFailure,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { isMailConfigured } from "@/lib/mailer";
import {
  VISITOR_COOKIE_NAME,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/visitor-auth";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

/**
 * POST { password } — demo-mode sign-in for the author's address only, used
 * while email delivery isn't connected. Once it is, the author gets a key by
 * email like everyone else and this route refuses.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (isMailConfigured() || !isAuthorPasscodeConfigured()) {
    return NextResponse.json({ error: "Use the key sent to your email." }, { status: 403 });
  }

  const ip = clientIp(request);
  const wait = authorRetryAfter(ip);
  if (wait > 0) {
    return NextResponse.json(
      { error: `Too many tries. Wait ${String(Math.ceil(wait / 60))} min.`, retryAfter: wait },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const password = typeof body.password === "string" ? body.password : "";
  if (!verifyAdminPassword(password)) {
    recordAuthorFailure(ip);
    return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
  }

  clearAuthorFailures(ip);
  const email = authorEmail();
  const response = NextResponse.json({ ok: true, email });
  response.cookies.set(VISITOR_COOKIE_NAME, createSessionToken(email), sessionCookieOptions);
  return response;
}
