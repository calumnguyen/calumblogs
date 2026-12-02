import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ArrowUpRight, MessageSquare, Phone } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free mental health support",
  description:
    "Free, confidential, 24/7 crisis and mental health support in the U.S., with help in Spanish and Vietnamese.",
  alternates: { canonical: "/support" },
};

/** Last time every number and keyword below was checked on the official sites. */
const CHECKED = "December 2, 2026";

const ui = { fontFamily: "var(--font-ui)" } as const;

interface Action {
  label: string;
  href: string;
  kind: "call" | "text" | "link";
}

interface Resource {
  name: string;
  detail: string;
  actions: Action[];
}

const RESOURCES: Resource[] = [
  {
    name: "988 Suicide & Crisis Lifeline",
    detail: "Free, confidential support for anyone in emotional distress or crisis. 24/7.",
    actions: [
      { label: "Call 988", href: "tel:988", kind: "call" },
      { label: "Text 988", href: "sms:988", kind: "text" },
      { label: "Chat online", href: "https://chat.988lifeline.org/", kind: "link" },
    ],
  },
  {
    name: "Crisis Text Line",
    detail: "Text HOME to 741741 to reach a trained volunteer crisis counselor. 24/7.",
    actions: [{ label: "Text HOME to 741741", href: "sms:741741?&body=HOME", kind: "text" }],
  },
  {
    name: "Veterans Crisis Line",
    detail: "For veterans, service members and their families. Dial 988 then press 1, or text 838255. 24/7.",
    actions: [
      { label: "Call 988, press 1", href: "tel:988", kind: "call" },
      { label: "Text 838255", href: "sms:838255", kind: "text" },
    ],
  },
  {
    name: "NAMI HelpLine",
    detail: "Information, referrals and peer support (not a crisis line). Monday–Friday, 10 a.m.–10 p.m. ET.",
    actions: [
      { label: "Call 1-800-950-6264", href: "tel:18009506264", kind: "call" },
      { label: "nami.org", href: "https://www.nami.org/support-education/nami-helpline/", kind: "link" },
    ],
  },
  {
    name: "Outside the U.S.",
    detail: "Find a Helpline lists free, confidential support in over 175 countries.",
    actions: [{ label: "findahelpline.com", href: "https://findahelpline.com", kind: "link" }],
  },
];

function ActionLink({ a }: { a: Action }): React.JSX.Element {
  const external = a.kind === "link";
  const Icon = a.kind === "call" ? Phone : a.kind === "text" ? MessageSquare : ArrowUpRight;
  return (
    <a
      href={a.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium transition-colors hover:border-[var(--border-strong)]"
      style={{ ...ui, borderColor: "var(--border-strong)", color: "var(--ink)" }}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {a.label}
    </a>
  );
}

function Section({
  id,
  lang,
  title,
  children,
}: {
  id: string;
  lang?: string;
  title: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section id={id} lang={lang} className="mt-12 scroll-mt-24" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="mb-3 text-[13px] font-medium" style={{ ...ui, color: "var(--accent-rose)" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

const body = { fontFamily: "var(--font-ui)", color: "var(--ink-soft)" } as const;

export default function SupportPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="civic-page mx-auto my-4 w-[calc(100%-1.25rem)] max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
        <h1
          className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
          style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}
        >
          Free mental health support
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed" style={body}>
          You don’t have to go through it alone. Every service here is free and confidential.
        </p>
        <p className="mt-3 text-[14px]" style={{ ...ui, color: "var(--muted)" }}>
          <a href="#espanol" className="underline underline-offset-4 py-2" style={{ color: "var(--ink)" }}>
            En español
          </a>
          {" · "}
          <a href="#tieng-viet" className="underline underline-offset-4 py-2" style={{ color: "var(--ink)" }} lang="vi">
            Tiếng Việt
          </a>
        </p>

        <div
          className="mt-8 border-l-2 py-1 pl-4"
          style={{ borderColor: "var(--accent-rose)" }}
          role="note"
        >
          <p className="text-[16px] font-medium" style={{ ...ui, color: "var(--ink)" }}>
            In immediate danger? Call 911 or go to the nearest emergency room.
          </p>
          <a href="tel:911" className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium" style={{ ...ui, backgroundColor: "var(--ink)", color: "var(--bg)" }}>
            <Phone className="size-3.5" aria-hidden="true" /> Call 911
          </a>
        </div>

        <Section id="us" title="In the United States">
          <ul className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
            {RESOURCES.map((r) => (
              <li key={r.name} className="py-5" style={{ borderColor: "var(--border)" }}>
                <h3 className="text-xl tracking-tight" style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}>
                  {r.name}
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed" style={body}>
                  {r.detail}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.actions.map((a) => (
                    <ActionLink key={a.label} a={a} />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="espanol" lang="es" title="En español">
          <div className="space-y-3 text-[15px] leading-relaxed" style={body}>
            <p>
              <strong style={{ color: "var(--ink)" }}>988 Lifeline:</strong> llama al 988 y marca 2 para hablar
              con un consejero en español, o envía un mensaje de texto al 988 y escribe “Ayuda”. También puedes
              chatear en español. Gratis, confidencial, 24/7.
            </p>
            <p>
              <strong style={{ color: "var(--ink)" }}>Crisis Text Line:</strong> envía HOLA al 741741.
            </p>
            <p>En una emergencia, llama al 911.</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <ActionLink a={{ label: "Llamar al 988", href: "tel:988", kind: "call" }} />
            <ActionLink a={{ label: "Textear “Ayuda” al 988", href: "sms:988?&body=Ayuda", kind: "text" }} />
            <ActionLink a={{ label: "Chatear en español", href: "https://chat.988lifeline.org/?lang=es", kind: "link" }} />
          </div>
        </Section>

        <Section id="tieng-viet" lang="vi" title="Tiếng Việt">
          <div className="space-y-3 text-[15px] leading-relaxed" style={body}>
            <p>
              <strong style={{ color: "var(--ink)" }}>Đường dây 988:</strong> gọi 988 và nói “Vietnamese” để
              được nối máy với thông dịch viên tiếng Việt. Có sẵn 24/7, chỉ qua cuộc gọi. Hiện dịch vụ nhắn tin
              và chat của 988 chỉ có tiếng Anh và tiếng Tây Ban Nha.
            </p>
            <p>Trong trường hợp khẩn cấp, hãy gọi 911.</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <ActionLink a={{ label: "Gọi 988", href: "tel:988", kind: "call" }} />
            <ActionLink a={{ label: "Gọi 911", href: "tel:911", kind: "call" }} />
          </div>
        </Section>

        <p className="mt-12 text-[13px] leading-relaxed" style={{ ...ui, color: "var(--muted)" }}>
          Numbers checked on the official sites on {CHECKED}. This page shares resources; it isn’t medical
          advice.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
