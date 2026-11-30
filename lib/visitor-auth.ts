import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Passwordless "magic key" sign-in for visitors (readers, recruiters).
 *
 * Stateless: a request produces a signed challenge. The emailed link carries
 * the challenge + signature; the 6-digit key is an HMAC of the challenge, so
 * the server can check either without a database.
 */

export const VISITOR_COOKIE_NAME = "calum_visitor_session";
export const MAGIC_TTL_MS = 15 * 60 * 1000;
export const SESSION_TTL_S = 60 * 60 * 24 * 30;

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ??
    process.env.ADMIN_WRITE_PASSWORD ??
    "memento-mori-dev-secret"
  );
}

function hmac(purpose: string, data: string): string {
  return createHmac("sha256", getSecret())
    .update(`${purpose}:${data}`)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function encode(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function decode(value: string): unknown {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

interface ChallengePayload {
  e: string;
  x: number;
  n: string;
}

function readChallenge(challenge: string): ChallengePayload | null {
  const data = decode(challenge);
  if (
    !data ||
    typeof data !== "object" ||
    typeof (data as ChallengePayload).e !== "string" ||
    typeof (data as ChallengePayload).x !== "number"
  ) {
    return null;
  }
  const payload = data as ChallengePayload;
  if (Date.now() > payload.x) return null;
  return payload;
}

function codeFor(challenge: string): string {
  const digest = createHmac("sha256", getSecret())
    .update(`code:${challenge}`)
    .digest();
  return String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");
}

export interface MagicChallenge {
  challenge: string;
  linkToken: string;
  code: string;
}

export function createMagicChallenge(email: string): MagicChallenge {
  const nonce = randomBytes(8).toString("base64url");
  const challenge = encode({
    e: email,
    x: Date.now() + MAGIC_TTL_MS,
    n: nonce,
  } satisfies ChallengePayload);
  rememberLatest(email, nonce);
  return {
    challenge,
    linkToken: `${challenge}.${hmac("link", challenge)}`,
    code: codeFor(challenge),
  };
}

/*
 * One-time use. Keys and links are single-use, and asking for a new key
 * retires the previous one. Tracked in memory per server instance — enough
 * for one Node server; on multi-instance hosting, back these maps with a
 * shared store (e.g. Upstash / Vercel KV) for a hard guarantee.
 */
const usedChallenges = new Map<string, number>(); // nonce → expiry
const latestChallenge = new Map<string, string>(); // email → nonce
const revokedSessions = new Map<string, number>(); // session id → expiry

function sweep(map: Map<string, number>): void {
  if (map.size < 2000) return;
  const now = Date.now();
  for (const [k, exp] of map) if (exp < now) map.delete(k);
}

function rememberLatest(email: string, nonce: string): void {
  latestChallenge.delete(email);
  latestChallenge.set(email, nonce);
  if (latestChallenge.size > 5000) {
    const oldest = latestChallenge.keys().next().value;
    if (oldest !== undefined) latestChallenge.delete(oldest);
  }
}

type Usable = { ok: true; payload: ChallengePayload } | { ok: false; error: string };

function usableChallenge(challenge: string): Usable {
  const payload = readChallenge(challenge);
  if (!payload) return { ok: false, error: "This key has expired. Request a new one." };
  if (usedChallenges.has(payload.n)) {
    return { ok: false, error: "This key was already used. Request a new one." };
  }
  const latest = latestChallenge.get(payload.e);
  if (latest !== undefined && latest !== payload.n) {
    return { ok: false, error: "A newer key was sent. Use the latest email." };
  }
  return { ok: true, payload };
}

function consume(payload: ChallengePayload): void {
  usedChallenges.set(payload.n, payload.x);
  sweep(usedChallenges);
  if (latestChallenge.get(payload.e) === payload.n) latestChallenge.delete(payload.e);
}

export function verifyMagicLink(
  token: string,
): { email: string } | { error: string } {
  const [challenge, sig] = token.split(".");
  if (!challenge || !sig || !safeEqual(sig, hmac("link", challenge))) {
    return { error: "invalid" };
  }
  const usable = usableChallenge(challenge);
  if (!usable.ok) return { error: usable.error };
  consume(usable.payload);
  return { email: usable.payload.e };
}

// Best-effort brute-force guard for the 6-digit key (per server instance).
const attempts = new Map<string, number>();
const MAX_CODE_ATTEMPTS = 5;

export function verifyMagicCode(
  challenge: string,
  code: string,
): { email: string } | { error: string } {
  const usable = usableChallenge(challenge);
  if (!usable.ok) return { error: usable.error };
  const { payload } = usable;

  const used = attempts.get(challenge) ?? 0;
  if (used >= MAX_CODE_ATTEMPTS) {
    return { error: "Too many tries. Request a new key." };
  }

  if (!safeEqual(code.replace(/\D/g, ""), codeFor(challenge))) {
    attempts.set(challenge, used + 1);
    if (attempts.size > 5000) attempts.clear();
    return { error: "That key doesn't match. Check the email and try again." };
  }

  attempts.delete(challenge);
  consume(payload);
  return { email: payload.e };
}

export function createSessionToken(email: string): string {
  const body = encode({
    e: email,
    i: Date.now(),
    s: randomBytes(9).toString("base64url"),
  });
  return `${body}.${hmac("session", body)}`;
}

interface SessionData {
  email: string;
  id: string;
  expires: number;
}

function parseSession(token: string | undefined): SessionData | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !safeEqual(sig, hmac("session", body))) return null;
  const data = decode(body) as { e?: unknown; i?: unknown; s?: unknown } | null;
  if (
    !data ||
    typeof data.e !== "string" ||
    typeof data.i !== "number" ||
    typeof data.s !== "string"
  ) {
    return null;
  }
  const expires = data.i + SESSION_TTL_S * 1000;
  if (Date.now() > expires || revokedSessions.has(data.s)) return null;
  return { email: data.e, id: data.s, expires };
}

export function readSessionToken(token: string | undefined): string | null {
  return parseSession(token)?.email ?? null;
}

/** Sign-out: the cookie is cleared, and this token stops working server-side. */
export async function revokeCurrentSession(): Promise<void> {
  const store = await cookies();
  const session = parseSession(store.get(VISITOR_COOKIE_NAME)?.value);
  if (!session) return;
  revokedSessions.set(session.id, session.expires);
  sweep(revokedSessions);
}

// Best-effort send limits (per server instance): protects inboxes and quota.
const lastSendByEmail = new Map<string, number>();
const sendsByIp = new Map<string, number[]>();
export const RESEND_COOLDOWN_S = 30;
const IP_WINDOW_MS = 10 * 60 * 1000;
const IP_MAX_SENDS = 8;

/** Returns seconds to wait, or 0 if a key may be sent now. */
export function sendRetryAfter(email: string, ip: string): number {
  const now = Date.now();
  const last = lastSendByEmail.get(email);
  if (last !== undefined && now - last < RESEND_COOLDOWN_S * 1000) {
    return Math.ceil((RESEND_COOLDOWN_S * 1000 - (now - last)) / 1000);
  }
  const recent = (sendsByIp.get(ip) ?? []).filter((t) => now - t < IP_WINDOW_MS);
  if (recent.length >= IP_MAX_SENDS) {
    const oldest = recent[0] ?? now;
    return Math.ceil((IP_WINDOW_MS - (now - oldest)) / 1000);
  }
  return 0;
}

export function recordSend(email: string, ip: string): void {
  const now = Date.now();
  lastSendByEmail.set(email, now);
  const recent = (sendsByIp.get(ip) ?? []).filter((t) => now - t < IP_WINDOW_MS);
  sendsByIp.set(ip, [...recent, now]);
  if (lastSendByEmail.size > 5000) lastSendByEmail.clear();
  if (sendsByIp.size > 5000) sendsByIp.clear();
}

export async function getVisitorEmail(): Promise<string | null> {
  const store = await cookies();
  return readSessionToken(store.get(VISITOR_COOKIE_NAME)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_S,
};

/** Only allow same-site relative redirects. */
export function safeNextPath(raw: unknown): string {
  if (typeof raw !== "string") return "/";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return "/";
  }
  return raw.slice(0, 512);
}
