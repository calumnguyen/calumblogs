import { NextResponse } from "next/server";
import { authorEmail, isAuthorPasscodeConfigured, verifyAdminPassword } from "@/lib/admin-auth";
import { isMailConfigured } from "@/lib/mailer";
import { takeRateLimit } from "@/lib/rate-limit";
import { clientIp, readJsonObject } from "@/lib/request-guards";
import { VISITOR_COOKIE_NAME, createSessionToken, sessionCookieOptions } from "@/lib/visitor-auth";

/** POST { password } signs in the author while email delivery is unconfigured. */
export async function POST(request: Request): Promise<NextResponse> {
  if (isMailConfigured() || !isAuthorPasscodeConfigured()) {
    return NextResponse.json({ error: "Use the key sent to your email." }, { status: 403 });
  }

  const body = await readJsonObject(request).catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const password = typeof body.password === "string" ? body.password : "";

  let wait: number;
  try {
    wait = await takeRateLimit(`memento:author:passcode:${clientIp(request)}`, 600, 5);
  } catch {
    return NextResponse.json({ error: "Sign-in is unavailable right now." }, { status: 503 });
  }
  if (wait > 0) {
    return NextResponse.json(
      { error: `Too many tries. Wait ${String(Math.ceil(wait / 60))} min.`, retryAfter: wait },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }
  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
  }

  const email = authorEmail();
  const response = NextResponse.json({ ok: true, email });
  response.cookies.set(VISITOR_COOKIE_NAME, createSessionToken(email), sessionCookieOptions);
  return response;
}
