import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "calum_author_session";

function getAdminPassword(): string {
  return process.env.ADMIN_WRITE_PASSWORD ?? "calum1112";
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  return timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
}

export function createAdminSessionToken(): string {
  return createHmac("sha256", getAdminPassword())
    .update("calum-author-session-v1")
    .digest("hex");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }
  const expected = createAdminSessionToken();
  return timingSafeEqual(sha256Buffer(token), sha256Buffer(expected));
}
