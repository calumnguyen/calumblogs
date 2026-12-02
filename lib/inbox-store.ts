import { randomUUID } from "node:crypto";

/**
 * The author's inbox: every message sent from the contact form.
 *
 * Stored in Redis over its REST API (Upstash, or Vercel KV which is Upstash
 * underneath) when KV_REST_API_URL + KV_REST_API_TOKEN — or
 * UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN — are set. Without them it
 * falls back to this server's memory, which forgets on restart or redeploy;
 * the inbox says so on screen.
 */

/** One message after the first, in either direction. */
export interface ThreadReply {
  id: string;
  from: "author" | "visitor";
  body: string;
  at: number;
}

/**
 * A conversation started from the contact form. `read`/`archived` are the
 * author's view; `visitorSeenAt` tracks what the visitor has seen.
 */
export interface InboxMessage {
  id: string;
  createdAt: number;
  email: string;
  name: string;
  topic: string;
  message: string;
  read: boolean;
  archived: boolean;
  replies?: ThreadReply[];
  /** Last activity from either side. */
  updatedAt?: number;
  visitorSeenAt?: number;
  /* The visitor's own view — independent of the author's read/archived. */
  visitorArchived?: boolean;
  visitorMarkedUnread?: boolean;
  /** Removed from the visitor's inbox; Calum keeps his copy. */
  visitorHidden?: boolean;
}

export const lastActivity = (m: InboxMessage): number => m.updatedAt ?? m.createdAt;

/** The visitor has an author reply they haven't opened yet. */
export function unreadForVisitor(m: InboxMessage): boolean {
  if (m.visitorMarkedUnread) return true;
  const lastAuthor = (m.replies ?? []).filter((r) => r.from === "author").at(-1);
  return Boolean(lastAuthor && lastAuthor.at > (m.visitorSeenAt ?? 0));
}

export type InboxStorage = "redis" | "memory";

const HASH_KEY = "memento:inbox";
const MAX_MESSAGES = 1000;

interface RedisConfig {
  url: string;
  token: string;
}

function firstEnv(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return undefined;
}

function redisConfig(): RedisConfig | null {
  const url = firstEnv("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL");
  const token = firstEnv("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function inboxStorage(): InboxStorage {
  return redisConfig() ? "redis" : "memory";
}

async function redis(cfg: RedisConfig, command: (string | number)[]): Promise<unknown> {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (!res.ok || data.error) throw new Error(`Redis ${String(command[0])} failed: ${data.error ?? String(res.status)}`);
  return data.result;
}

/* ---- memory fallback (dev, or until Redis is connected) ---- */

const globalStore = globalThis as unknown as { __mementoInbox?: Map<string, InboxMessage> };
function memory(): Map<string, InboxMessage> {
  globalStore.__mementoInbox ??= new Map();
  return globalStore.__mementoInbox;
}

function parse(raw: unknown): InboxMessage | null {
  if (typeof raw !== "string") return null;
  try {
    const m = JSON.parse(raw) as InboxMessage;
    return typeof m.id === "string" ? m : null;
  } catch {
    return null;
  }
}

/* ---- public API ---- */

export async function listMessages(): Promise<InboxMessage[]> {
  const cfg = redisConfig();
  let list: InboxMessage[];
  if (cfg) {
    const flat = (await redis(cfg, ["HGETALL", HASH_KEY])) as string[] | null;
    list = [];
    for (let i = 1; i < (flat?.length ?? 0); i += 2) {
      const m = parse(flat?.[i]);
      if (m) list.push(m);
    }
  } else {
    list = [...memory().values()];
  }
  return list.sort((a, b) => lastActivity(b) - lastActivity(a));
}

/** Every conversation started from this address, newest activity first. */
export async function listMessagesFor(
  email: string,
  { includeHidden = false }: { includeHidden?: boolean } = {},
): Promise<InboxMessage[]> {
  const e = email.toLowerCase();
  return (await listMessages()).filter(
    (m) => m.email.toLowerCase() === e && (includeHidden || !m.visitorHidden),
  );
}

export async function getMessage(id: string): Promise<InboxMessage | null> {
  const cfg = redisConfig();
  if (cfg) return parse(await redis(cfg, ["HGET", HASH_KEY, id]));
  return memory().get(id) ?? null;
}

async function putMessage(m: InboxMessage): Promise<void> {
  const cfg = redisConfig();
  if (cfg) {
    await redis(cfg, ["HSET", HASH_KEY, m.id, JSON.stringify(m)]);
    return;
  }
  memory().set(m.id, m);
}

export async function addMessage(
  input: Pick<InboxMessage, "email" | "name" | "topic" | "message">,
): Promise<InboxMessage> {
  const m: InboxMessage = {
    ...input,
    id: randomUUID(),
    createdAt: Date.now(),
    read: false,
    archived: false,
    replies: [],
    updatedAt: Date.now(),
    visitorSeenAt: Date.now(),
  };
  await putMessage(m);

  // Keep the store bounded: drop the oldest archived (then oldest) messages.
  const cfg = redisConfig();
  const count = cfg ? Number(await redis(cfg, ["HLEN", HASH_KEY])) : memory().size;
  if (count > MAX_MESSAGES) {
    const oldestFirst = (await listMessages()).reverse();
    const victims = [
      ...oldestFirst.filter((x) => x.archived),
      ...oldestFirst.filter((x) => !x.archived),
    ].slice(0, count - MAX_MESSAGES);
    for (const v of victims) await deleteMessage(v.id);
  }
  return m;
}

export async function updateMessage(
  id: string,
  patch: Partial<Pick<InboxMessage, "read" | "archived">>,
): Promise<InboxMessage | null> {
  const m = await getMessage(id);
  if (!m) return null;
  const next = { ...m, ...patch };
  await putMessage(next);
  return next;
}

export async function deleteMessage(id: string): Promise<boolean> {
  const cfg = redisConfig();
  if (cfg) return Number(await redis(cfg, ["HDEL", HASH_KEY, id])) > 0;
  return memory().delete(id);
}

/**
 * Add a reply. From the visitor: it reopens the conversation for the author.
 * From the author: the visitor sees it as new until they open it.
 */
export async function addReply(
  id: string,
  from: ThreadReply["from"],
  body: string,
): Promise<InboxMessage | null> {
  const m = await getMessage(id);
  if (!m) return null;
  const now = Date.now();
  const reply: ThreadReply = { id: randomUUID(), from, body, at: now };
  const next: InboxMessage = {
    ...m,
    replies: [...(m.replies ?? []), reply],
    updatedAt: now,
    ...(from === "visitor"
      ? { read: false, archived: false, visitorSeenAt: now, visitorArchived: false }
      : // A new reply from Calum lands back in the visitor's inbox, like email.
        { read: true, visitorArchived: false, visitorHidden: false }),
  };
  await putMessage(next);
  return next;
}

export async function markSeenByVisitor(id: string): Promise<void> {
  const m = await getMessage(id);
  if (m) await putMessage({ ...m, visitorSeenAt: Date.now(), visitorMarkedUnread: false });
}

/** The visitor archives, marks unread, or removes a conversation from their inbox. */
export async function updateVisitorView(
  id: string,
  patch: { archived?: boolean; unread?: boolean; hidden?: boolean },
): Promise<InboxMessage | null> {
  const m = await getMessage(id);
  if (!m) return null;
  const next: InboxMessage = {
    ...m,
    ...(patch.archived === undefined ? {} : { visitorArchived: patch.archived }),
    ...(patch.unread === undefined
      ? {}
      : patch.unread
        ? { visitorMarkedUnread: true }
        : { visitorMarkedUnread: false, visitorSeenAt: Date.now() }),
    ...(patch.hidden === undefined ? {} : { visitorHidden: patch.hidden }),
  };
  await putMessage(next);
  return next;
}

/** Part of deleting an account: remove every conversation from this address. */
export async function deleteMessagesFor(email: string): Promise<number> {
  const mine = await listMessagesFor(email, { includeHidden: true });
  for (const m of mine) await deleteMessage(m.id);
  return mine.length;
}
