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
