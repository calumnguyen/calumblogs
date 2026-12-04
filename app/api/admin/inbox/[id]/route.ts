import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteMessage, updateMessage } from "@/lib/inbox-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ id: string }>;
}

/** PATCH { read?, archived? } — mark a message. Author only. */
export async function PATCH(request: Request, { params }: Ctx): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }
  const { id } = await params;
  let body: { read?: unknown; archived?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const patch: { read?: boolean; archived?: boolean } = {};
  if (typeof body.read === "boolean") patch.read = body.read;
  if (typeof body.archived === "boolean") patch.archived = body.archived;

  const message = await updateMessage(id, patch);
  if (!message) return NextResponse.json({ error: "Message not found." }, { status: 404 });
  return NextResponse.json({ message });
}

/** DELETE — remove a message for good. Author only. */
export async function DELETE(_request: Request, { params }: Ctx): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }
  const { id } = await params;
  const removed = await deleteMessage(id);
  if (!removed) return NextResponse.json({ error: "Message not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
