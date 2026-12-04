import { unreadForVisitor, type InboxMessage, type ThreadReply } from "@/lib/inbox-store";
import { cleanSharedPiece, type SharedPiece } from "@/lib/shared-piece";

/** What a visitor gets back about their own conversation (no author flags). */
export interface VisitorThread {
  id: string;
  createdAt: number;
  updatedAt: number;
  topic: string;
  message: string;
  piece?: SharedPiece;
  replies: ThreadReply[];
  unread: boolean;
  archived: boolean;
}

export function toVisitorThread(m: InboxMessage): VisitorThread {
  return {
    id: m.id,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt ?? m.createdAt,
    topic: m.topic,
    message: m.message,
    piece: cleanSharedPiece(m.piece),
    replies: m.replies ?? [],
    unread: unreadForVisitor(m),
    archived: Boolean(m.visitorArchived),
  };
}

/** A reply body: trimmed, 1–5000 characters, or null. */
export function cleanBody(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const body = raw.trim();
  return body.length >= 1 && body.length <= 5000 ? body : null;
}
