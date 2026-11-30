import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "calum_author_session";

/**
 * The author passcode lives in ADMIN_WRITE_PASSWORD. The repo is public, so a
 * built-in fallback is only allowed in local development.
 */
function getAdminPassword(): string | null {
  const fromEnv = process.env.ADMIN_WRITE_PASSWORD?.trim();
  if (fromEnv) return fromEnv;
  return process.env.NODE_ENV === "production" ? null : "calum1112";
}

export function isAuthorLoginConfigured(): boolean {
  return getAdminPassword() !== null;
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected) return false;
  return timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
}

export function createAdminSessionToken(): string {
  const password = getAdminPassword();
  if (!password) throw new Error("Author login is not configured.");
  return createHmac("sha256", password)
    .update("calum-author-session-v1")
    .digest("hex");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!getAdminPassword()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }
  const expected = createAdminSessionToken();
  return timingSafeEqual(sha256Buffer(token), sha256Buffer(expected));
}

/* Wrong-passcode throttle, per IP (in memory, per server instance). */
const MAX_FAILS = 5;
const FAIL_WINDOW_MS = 10 * 60 * 1000;
const failures = new Map<string, number[]>();

function recentFails(ip: string): number[] {
  const now = Date.now();
  const list = (failures.get(ip) ?? []).filter((t) => now - t < FAIL_WINDOW_MS);
  failures.set(ip, list);
  return list;
}

/** Seconds until this IP may try again, or 0. */
export function authorRetryAfter(ip: string): number {
  const list = recentFails(ip);
  if (list.length < MAX_FAILS) return 0;
  const oldest = list[0] ?? Date.now();
  return Math.max(1, Math.ceil((oldest + FAIL_WINDOW_MS - Date.now()) / 1000));
}

export function recordAuthorFailure(ip: string): void {
  recentFails(ip).push(Date.now());
}

export function clearAuthorFailures(ip: string): void {
  failures.delete(ip);
}
