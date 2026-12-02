import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { ArrowUpRight, Play } from "lucide-react";
import { ACTIVISM, MOVEMENT } from "@/lib/activism";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${ACTIVISM.title} · Activism`,
  description: `${ACTIVISM.title}: Calum Nguyen on ${ACTIVISM.cause.toLowerCase()} and ${MOVEMENT.name}.`,
  alternates: { canonical: "/activism" },
};

const ui = { fontFamily: "var(--font-ui)" } as const;

function Paragraphs({ text }: { text: string }): React.JSX.Element {
  return (
    <div className="space-y-4">
      {text.split(/\n{2,}/).map((p) => (
        <p key={p.slice(0, 24)} className="text-base sm:text-lg leading-relaxed" style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}>
          {p}
        </p>
      ))}
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <h2 id={id} className="mb-4 text-[13px] font-medium" style={{ ...ui, color: "var(--accent-rose)" }}>
      {children}
    </h2>
  );
}

export default function ActivismPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="activism" />
      <SiteHeader />
      <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-3xl flex-1 rounded-2xl px-5 sm:px-10 pt-8 sm:pt-12 pb-10">
        <p className="text-[13px] font-medium" style={{ ...ui, color: "var(--accent)" }}>
          Activism · {ACTIVISM.cause}
        </p>
        <h1
          className="mt-3 text-[2.25rem] sm:text-6xl font-normal leading-[1.05] tracking-[-0.025em]"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
        >
          {ACTIVISM.title}
        </h1>
        <div className="mt-6">
          <Paragraphs text={ACTIVISM.intro} />
        </div>

        <section className="mt-8" aria-labelledby="role-heading">
          <SectionTitle id="role-heading">Calum’s role</SectionTitle>
          <p className="mb-2 text-xl" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            {ACTIVISM.role.title}
          </p>
          <Paragraphs text={ACTIVISM.role.detail} />
        </section>

        <figure className="mt-10 border-l-2 pl-5 sm:pl-6" style={{ borderColor: "var(--accent-rose)" }}>
          <blockquote
            className="text-2xl sm:text-3xl italic leading-snug tracking-tight"
            style={{ fontFamily: "var(--font-body)", color: "var(--ink)" }}
          >
            “{ACTIVISM.quote.text}”
          </blockquote>
          <figcaption className="mt-3 text-[13px]" style={{ ...ui, color: "var(--muted)" }}>
            {ACTIVISM.quote.by}
          </figcaption>
          <a
            href={ACTIVISM.quote.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors hover:border-[var(--border-strong)]"
            style={{ ...ui, borderColor: "var(--border-strong)", color: "var(--ink)" }}
          >
            <Play className="size-3.5" aria-hidden="true" />
            Watch the speech
            <span className="sr-only">(opens KGW in a new tab)</span>
          </a>
        </figure>

        <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-x-6 border-y" style={{ borderColor: "var(--border)" }}>
          {ACTIVISM.facts.map((f) => (
            <div key={f.label} className="border-b py-3 sm:border-b-0" style={{ borderColor: "var(--border)" }}>
              <dt className="text-[12px]" style={{ ...ui, color: "var(--muted)" }}>
                {f.label}
              </dt>
              <dd className="mt-0.5 text-[16px]" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        {ACTIVISM.coverage.length > 0 ? (
          <section className="mt-12" aria-labelledby="press-heading">
            <SectionTitle id="press-heading">Coverage</SectionTitle>
            <ul className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
              {ACTIVISM.coverage.map((c) => (
                <li key={c.url} style={{ borderColor: "var(--border)" }}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-4 py-4">
                    <span className="min-w-0">
                      <span className="block text-[12px]" style={{ ...ui, color: "var(--muted)" }}>
                        {c.kind} · {c.outlet}
                        {c.date ? ` · ${c.date}` : ""}
                      </span>
                      <span
                        className="mt-1 block text-lg leading-snug transition-colors group-hover:text-[var(--accent-rose)]"
                        style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                      >
                        {c.title}
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 size-4 shrink-0" style={{ color: "var(--muted)" }} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-12" aria-labelledby="movement-heading">
          <SectionTitle id="movement-heading">About {MOVEMENT.name}</SectionTitle>
          <p className="text-base sm:text-lg leading-relaxed" style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}>
            {MOVEMENT.summary}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
            {MOVEMENT.links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 py-2 text-sm underline underline-offset-4"
                style={{ ...ui, color: "var(--ink)" }}
              >
                {l.label} <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>


        <section className="mt-12 border-t pt-8" style={{ borderColor: "var(--border)" }} aria-labelledby="help-heading">
          <h2 id="help-heading" className="text-xl sm:text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            Want to help?
          </h2>
          <a
            href="https://marchforourlives.org"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
            style={{ ...ui, backgroundColor: "var(--ink)", color: "var(--bg)" }}
          >
            Get involved with {MOVEMENT.name} <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
