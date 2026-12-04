import { NextResponse } from "next/server";
import { getVisitorEmail } from "@/lib/visitor-auth";
import { addReply, getMessage, markSeenByVisitor, updateVisitorView } from "@/lib/inbox-store";
import { cleanBody, toVisitorThread } from "@/lib/thread-view";
import { escapeHtml, isMailConfigured, sendMail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ id: string }>;
}

/** Only the visitor who started a conversation can see or add to it. */
async function ownThread(id: string): Promise<{ email: string } | NextResponse> {
  const email = await getVisitorEmail();
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const m = await getMessage(id);
  if (!m || m.email.toLowerCase() !== email.toLowerCase()) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }
  return { email };
}

/** POST { body } — reply in your own conversation. */
export async function POST(request: Request, { params }: Ctx): Promise<NextResponse> {
  const { id } = await params;
  const owner = await ownThread(id);
  if (owner instanceof NextResponse) return owner;

  let raw: { body?: unknown };
  try {
    raw = (await request.json()) as typeof raw;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const body = cleanBody(raw.body);
  if (!body) {
    return NextResponse.json({ error: "Write something (up to 5,000 characters)." }, { status: 400 });
  }

  const thread = await addReply(id, "visitor", body);
  if (!thread) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

  if (isMailConfigured()) {
    void sendMail({
      to: process.env.CONTACT_INBOX ?? "calumengee@gmail.com",
      replyTo: owner.email,
      subject: `[memento-mori] New reply from ${thread.name || owner.email}`,
      text: `${owner.email} replied in “${thread.topic}”:\n\n${body}`,
      html: `<p><strong>${escapeHtml(owner.email)}</strong> replied in “${escapeHtml(thread.topic)}”:</p><p style="white-space:pre-wrap">${escapeHtml(body)}</p>`,
    });
  }
  return NextResponse.json({ thread: toVisitorThread(thread) });
}

/**
 * PATCH {} — mark seen. PATCH { archived?, unread? } — organize your inbox.
 * Only changes your own view; Calum's inbox is untouched.
 */
export async function PATCH(request: Request, { params }: Ctx): Promise<NextResponse> {
  const { id } = await params;
  const owner = await ownThread(id);
  if (owner instanceof NextResponse) return owner;

  let raw: { archived?: unknown; unread?: unknown } = {};
  try {
    raw = (await request.json()) as typeof raw;
  } catch {
    // No body: just "I've seen it".
  }
  const patch: { archived?: boolean; unread?: boolean } = {};
  if (typeof raw.archived === "boolean") patch.archived = raw.archived;
  if (typeof raw.unread === "boolean") patch.unread = raw.unread;

  if (patch.archived === undefined && patch.unread === undefined) {
    await markSeenByVisitor(id);
    return NextResponse.json({ ok: true });
  }
  const thread = await updateVisitorView(id, patch);
  if (!thread) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  return NextResponse.json({ thread: toVisitorThread(thread) });
}

/** DELETE — remove the conversation from your inbox (Calum keeps his copy). */
export async function DELETE(_request: Request, { params }: Ctx): Promise<NextResponse> {
  const { id } = await params;
  const owner = await ownThread(id);
  if (owner instanceof NextResponse) return owner;
  await updateVisitorView(id, { hidden: true });
  return NextResponse.json({ ok: true });
}
