import { isIP } from "node:net";

export function siteOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return new URL(configured).origin;
  return new URL(request.url).origin;
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  const type = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  const origin = request.headers.get("origin");
  if (type !== "application/json" || !origin || (origin !== new URL(request.url).origin && origin !== siteOrigin(request))) {
    throw new Error("Invalid request");
  }
  const body: unknown = await request.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid request");
  return body as Record<string, unknown>;
}

export function clientIp(request: Request): string {
  // Vercel overwrites x-real-ip. Other production hosts must supply it at their trusted ingress.
  const real = request.headers.get("x-real-ip")?.trim();
  if (real && isIP(real)) return real.toLowerCase();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if ((process.env.VERCEL === "1" || process.env.NODE_ENV !== "production") && forwarded && isIP(forwarded)) {
    return forwarded.toLowerCase();
  }
  return "unknown";
}
