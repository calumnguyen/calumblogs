import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { addReply } from "@/lib/inbox-store";
import { cleanBody } from "@/lib/thread-view";
import { escapeHtml, isMailConfigured, sendMail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

/** POST { body } — Calum replies; the visitor sees it in their messages. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }
  const { id } = await params;
  let raw: { body?: unknown };
  try {
    raw = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const body = cleanBody(raw.body);
  if (!body) {
    return NextResponse.json({ error: "Write something (up to 5,000 characters)." }, { status: 400 });
  }

  const message = await addReply(id, "author", body);
  if (!message) return NextResponse.json({ error: "Message not found." }, { status: 404 });

  // Let the visitor know, when email is connected.
  if (isMailConfigured()) {
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
    void sendMail({
      to: message.email,
      subject: "Calum replied to your message",
      text: `${body}\n\nRead and reply: ${origin}/messages`,
      html: `<p style="white-space:pre-wrap">${escapeHtml(body)}</p><p><a href="${escapeHtml(`${origin}/messages`)}">Read and reply →</a></p>`,
    });
  }
  return NextResponse.json({ message });
}
