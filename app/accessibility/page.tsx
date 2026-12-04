import Link from "next/link";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "How memento-mori meets WCAG 2.1 Level AA, the standard used for ADA compliance, and how to report a barrier.",
  alternates: { canonical: "/accessibility" },
};

const REVIEWED = "December 1, 2026";

const MEASURES: { title: string; body: string }[] = [
  {
    title: "Keyboard first",
    body: "Every link, button, menu and dialog works with a keyboard alone. A visible focus ring shows where you are, and a “Skip to main content” link is the first stop on every page.",
  },
  {
    title: "Screen readers",
    body: "Pages use real headings and landmarks, controls have spoken names and states, and dialogs move focus in, keep it there, and give it back when they close.",
  },
  {
    title: "Readable color",
    body: "Text meets a contrast ratio of at least 4.5 to 1 (3 to 1 for large text) in both the dark Midnight and light Letters themes.",
  },
  {
    title: "Calm motion",
    body: "If your device asks to reduce motion, animations stop. Anything that rotates on its own, like the quotes, can be paused.",
  },
  {
    title: "Zoom and small screens",
    body: "Pages can be zoomed in until the layout is 320 pixels wide (about 400% on a laptop) without sideways scrolling. Form fields are sized so phones don’t zoom in unexpectedly.",
  },
  {
    title: "Languages",
    body: "Pieces written in Vietnamese are marked as Vietnamese, so screen readers switch to the right voice.",
  },
  {
    title: "Forms",
    body: "Sign-in and contact forms have labels, clear error messages that are announced, and no passwords. Sign-in keys expire for security, and a new one is always a tap away.",
  },
];

const LIMITS: string[] = [
  "Some photos inside older pieces don’t have written descriptions yet. We’re adding them as pieces are revised.",
  "Live previews of other websites and the embedded commencement video come from third parties and follow their own accessibility.",
];

export default function AccessibilityPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 sm:px-10 pt-8 sm:pt-14 pb-10">
        <header className="space-y-4">
          <p
            className="text-[13px] font-medium"
            style={{ fontFamily: "var(--font-ui)", color: "var(--accent)" }}
          >
            Accessibility statement
          </p>
          <h1
            className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Built for every reader.
          </h1>
          <p
            className="text-base sm:text-lg leading-relaxed"
            style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}
          >
            memento-mori is designed to meet the{" "}
            <strong style={{ color: "var(--ink)", fontWeight: 500 }}>
              Web Content Accessibility Guidelines (WCAG) 2.1, Level AA
            </strong>
            , the standard used to measure ADA compliance for websites. We want
            the site to work for people who use screen readers, keyboards, voice
            control, magnification, or who simply read better with less motion.
          </p>
        </header>

        <section className="mt-12" aria-labelledby="measures-heading">
          <h2
            id="measures-heading"
            className="mb-4 text-[13px] font-medium"
            style={{ fontFamily: "var(--font-ui)", color: "var(--accent-rose)" }}
          >
            What we’ve done
          </h2>
          <ul className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
            {MEASURES.map((m) => (
              <li key={m.title} className="py-5" style={{ borderColor: "var(--border)" }}>
                <h3
                  className="text-xl tracking-tight"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                >
                  {m.title}
                </h3>
                <p
                  className="mt-1.5 text-base leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}
                >
                  {m.body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="limits-heading">
          <h2
            id="limits-heading"
            className="mb-4 text-[13px] font-medium"
            style={{ fontFamily: "var(--font-ui)", color: "var(--accent-rose)" }}
          >
            Known limitations
          </h2>
          <ul
            className="list-disc space-y-2 pl-5 text-base leading-relaxed"
            style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}
          >
            {LIMITS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>

        <section
          className="mt-12 rounded-2xl border p-5 sm:p-7"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
          aria-labelledby="feedback-heading"
        >
          <h2
            id="feedback-heading"
            className="text-xl sm:text-2xl tracking-tight"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Something in the way?
          </h2>
          <p
            className="mt-1.5 text-base leading-relaxed"
            style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}
          >
            If any part of this site is hard to use, tell us what you were
            trying to do and what got in the way. We reply within five business
            days and will get you the content another way in the meantime.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex h-11 items-center rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
            style={{
              fontFamily: "var(--font-ui)",
              backgroundColor: "var(--ink)",
              color: "var(--bg)",
            }}
          >
            Report a barrier
          </Link>
        </section>

        <p
          className="mt-10 text-[13px]"
          style={{ fontFamily: "var(--font-ui)", color: "var(--muted)" }}
        >
          Last reviewed {REVIEWED}. Checked with keyboard-only navigation and
          automated contrast, labeling and structure tests in both themes.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
