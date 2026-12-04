import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { authorEmail, isAdminAuthenticated } from "@/lib/admin-auth";
import { isMailConfigured } from "@/lib/mailer";
import { cleanLetter, sendLetter } from "@/lib/newsletter";
import { listSubscribers, recordSent, siteOrigin } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * POST { letter, test } — test sends only to the author; otherwise it goes to
 * every confirmed subscriber and lands in the sent list.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  let body: { letter?: unknown; test?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const letter = cleanLetter(body.letter);
  if (!letter) return NextResponse.json({ error: "It needs a subject and a few words." }, { status: 400 });

  const origin = siteOrigin(request);
  const test = body.test === true;
  const to = test
    ? [authorEmail()]
    : (await listSubscribers()).filter((s) => s.confirmed).map((s) => s.email);
  if (to.length === 0) return NextResponse.json({ error: "Nobody’s on the list yet." }, { status: 400 });

  if (!isMailConfigured()) {
    // Demo: nothing leaves the building, but the flow can be tried.
    if (!test) await recordSent({ id: randomUUID(), subject: letter.subject, sentAt: Date.now(), count: 0 });
    return NextResponse.json({ ok: true, count: 0, demo: true, recipients: to.length });
  }

  const count = await sendLetter(test ? { ...letter, subject: `[Test] ${letter.subject}` } : letter, origin, to);
  if (count === 0) return NextResponse.json({ error: "The mail service refused it. Try again." }, { status: 502 });
  if (!test) await recordSent({ id: randomUUID(), subject: letter.subject, sentAt: Date.now(), count });
  return NextResponse.json({ ok: true, count, recipients: to.length });
}
