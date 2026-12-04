import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { authorEmail, isAdminAuthenticated } from "@/lib/admin-auth";
import { isMailConfigured, mailFrom } from "@/lib/mailer";
import { cleanLetter, sendLetter, withLetterLock } from "@/lib/newsletter";
import { readJsonObject, siteOrigin } from "@/lib/request-guards";
import { authSecret } from "@/lib/secret";
import { getLetterAttempt, hasSubscriberStorage, listSubscribers, recordLetterAttempt } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const RETRY_WINDOW_MS = 23 * 60 * 60 * 1000;

function digest(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

/** Test sends go to the author; live sends go to the confirmed list. */
export async function POST(request: Request): Promise<NextResponse> {
  const deadline = Date.now() + 50_000;
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Author only." }, { status: 401 });
  const body = await readJsonObject(request).catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const letter = cleanLetter(body.letter);
  if (!letter) return NextResponse.json({ error: "It needs a subject and a few words." }, { status: 400 });

  const refused = (): NextResponse =>
    NextResponse.json({ error: "The mail service refused it. Try again." }, { status: 502 });
  if (!hasSubscriberStorage()) {
    return NextResponse.json({ error: "Letters aren’t set up yet." }, { status: 503 });
  }
  const origin = siteOrigin(request);
  const test = body.test === true;
  const author = authorEmail();
  const id = digest([author, test, letter]);

  try {
    const response = await withLetterLock(async () => {
      const previous = await getLetterAttempt(id);
      if (previous?.count) {
        return NextResponse.json({ ok: true, count: previous.count, recipients: previous.recipients });
      }
      const to = test
        ? [author]
        : (await listSubscribers()).filter((s) => s.confirmed).map((s) => s.email).sort();
      if (to.length === 0) return NextResponse.json({ error: "Nobody’s on the list yet." }, { status: 400 });
      const from = mailFrom();
      if (!from || !isMailConfigured()) {
        return process.env.NODE_ENV === "production"
          ? refused()
          : NextResponse.json({ ok: true, count: 0, demo: true, recipients: to.length });
      }

      authSecret();
      const audience = digest([to, origin, from]);
      const now = Date.now();
      // Retry with the original batch layout only while Resend still remembers the keys.
      if (previous && (previous.audience !== audience || now - previous.startedAt >= RETRY_WINDOW_MS)) {
        return refused();
      }
      const attempt = previous ?? { startedAt: now, audience, count: 0, attempted: 0, recipients: to.length };
      if (!previous) await recordLetterAttempt(id, attempt);

      const result = await sendLetter(
        test ? { ...letter, subject: `[Test] ${letter.subject}` } : letter,
        id,
        origin,
        to,
        from,
        deadline,
      );
      const attempted = Math.max(attempt.attempted, result.attempted);
      const count = result.count;
      const sent =
        !test && count > 0 ? { id: randomUUID(), subject: letter.subject, sentAt: Date.now(), count } : undefined;
      await recordLetterAttempt(id, { ...attempt, count, attempted }, sent);
      return count > 0 ? NextResponse.json({ ok: true, count, recipients: to.length }) : refused();
    });
    return response ?? NextResponse.json({ error: "A letter is already sending." }, { status: 409 });
  } catch {
    return refused();
  }
}
