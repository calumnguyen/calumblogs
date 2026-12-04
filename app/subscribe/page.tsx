import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { SubscribeForm } from "@/components/account/subscribe-form";

export const metadata: Metadata = {
  title: "Letters",
  description: "A short letter when there’s new writing on memento-mori.",
};

const DONE: Record<string, { title: string; text: string }> = {
  confirmed: { title: "You’re on the list.", text: "Next time something new goes up, a letter will find you." },
  invalid: { title: "That link didn’t work.", text: "It may be old or cut off. Try subscribing again below." },
  error: { title: "Something went wrong.", text: "Give it a minute and try the link again." },
};

export default async function SubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string }>;
}): Promise<React.JSX.Element> {
  const { done } = await searchParams;
  const message = done ? DONE[done] : undefined;
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-xl flex-1 px-5 pt-16 pb-10 sm:pt-24">
        <p className="text-[12px] font-medium uppercase tracking-[0.14em]" style={{ fontFamily: "var(--font-ui)", color: "var(--accent-rose)" }}>
          Letters
        </p>
        <h1 className="mt-3 text-4xl italic leading-tight tracking-tight sm:text-5xl" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
          {message?.title ?? "Hear when there’s something new"}
        </h1>
        <p className="mt-4 text-lg leading-relaxed" style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}>
          {message?.text ?? "Poems, late-night notes and the occasional update, sent only when there’s a new piece."}
        </p>
        {done === "confirmed" ? (
          <Link
            href="/blogs"
            className="mt-8 inline-flex min-h-11 items-center rounded-full px-5 text-[14px] font-medium"
            style={{ fontFamily: "var(--font-ui)", backgroundColor: "var(--ink)", color: "var(--bg)" }}
          >
            Read something now
          </Link>
        ) : (
          <SubscribeForm className="mt-8" />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
