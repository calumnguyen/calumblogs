import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  authorRetryAfter,
  clearAuthorFailures,
  createAdminSessionToken,
  isAuthorLoginConfigured,
  recordAuthorFailure,
  verifyAdminPassword,
} from "@/lib/admin-auth";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isAuthorLoginConfigured()) {
    return NextResponse.json(
      { error: "Author sign-in isn’t set up on this deployment yet." },
      { status: 503 },
    );
  }

  const ip = clientIp(request);
  const wait = authorRetryAfter(ip);
  if (wait > 0) {
    return NextResponse.json(
      {
        error: `Too many tries. Wait ${String(Math.ceil(wait / 60))} min and try again.`,
        retryAfter: wait,
      },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  try {
    const payload = (await request.json()) as { password?: unknown };
    const password = typeof payload.password === "string" ? payload.password : "";

    if (!verifyAdminPassword(password)) {
      recordAuthorFailure(ip);
      return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
    }

    clearAuthorFailures(ip);
    const response = NextResponse.json({ ok: true }, { status: 200 });
    response.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionToken(), {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export function DELETE(): NextResponse {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(ADMIN_COOKIE_NAME, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
