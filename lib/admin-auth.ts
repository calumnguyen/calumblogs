import { createHash, timingSafeEqual } from "node:crypto";
import { getVisitorEmail } from "@/lib/visitor-auth";

/**
 * The author is whoever signs in with Calum's address — the same magic-key
 * sign-in every visitor uses. No separate author login.
 */
export function authorEmail(): string {
  const fromEnv = process.env.AUTHOR_EMAIL?.trim().toLowerCase();
  if (fromEnv) return fromEnv;
  return "calumengee@gmail.com";
}

export function isAuthorEmail(email: string | null | undefined): boolean {
  return Boolean(email) && email?.trim().toLowerCase() === authorEmail();
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return isAuthorEmail(await getVisitorEmail());
}

/*
 * Demo fallback. Until email delivery is connected, sign-in keys are shown on
 * screen — which can't be allowed for the author's address. In that case the
 * author proves it with ADMIN_WRITE_PASSWORD instead (dev-only default, since
 * the repo is public).
 */
function getAdminPassword(): string | null {
  const fromEnv = process.env.ADMIN_WRITE_PASSWORD?.trim();
  if (fromEnv) return fromEnv;
  return process.env.NODE_ENV === "production" ? null : "calum1112";
}

export function isAuthorPasscodeConfigured(): boolean {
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
