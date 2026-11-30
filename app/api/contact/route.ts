import { NextResponse } from "next/server";
import { getVisitorEmail } from "@/lib/visitor-auth";
import { escapeHtml, isMailConfigured, sendMail } from "@/lib/mailer";

const TOPICS: Partial<Record<string, string>> = {
  work: "Work / opportunity",
  writing: "About the writing",
  hello: "Just saying hi",
};

/** POST { topic, name, message } — signed-in visitors only. */
export async function POST(request: Request): Promise<NextResponse> {
  const email = await getVisitorEmail();
  if (!email) {
    return NextResponse.json(
      { error: "Sign in with your magic key first." },
      { status: 401 },
    );
  }

  let body: { topic?: unknown; name?: unknown; message?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const name =
    typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
  const topic =
    (typeof body.topic === "string" ? TOPICS[body.topic] : undefined) ??
    "Just saying hi";

  if (message.length < 2 || message.length > 5000) {
    return NextResponse.json(
      { error: "Messages need to be between 2 and 5,000 characters." },
      { status: 400 },
    );
  }

  const inbox = process.env.CONTACT_INBOX ?? "calumengee@gmail.com";
  const from = name ? `${name} <${email}>` : email;

  if (!isMailConfigured()) {
    console.warn("[contact] email not configured — message not delivered", {
      from,
      topic,
      length: message.length,
    });
    return NextResponse.json({ ok: true, delivered: false });
  }

  const delivered = await sendMail({
    to: inbox,
    replyTo: email,
    subject: `[memento-mori] ${topic} — ${name || email}`,
    text: `From: ${from}\nTopic: ${topic}\n\n${message}`,
    html: `<p><strong>From:</strong> ${escapeHtml(from)}<br/><strong>Topic:</strong> ${escapeHtml(topic)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
  });

  if (!delivered) {
    return NextResponse.json(
      { error: "Couldn't deliver right now. Try again, or email directly." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, delivered: true });
}
