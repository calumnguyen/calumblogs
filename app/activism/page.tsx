import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { ArrowUpRight, Play } from "lucide-react";
import { ACTIVISM, MARCH_PHOTOS, MOVEMENT, WALKOUT_PHOTOS, type EventPhoto } from "@/lib/activism";
import Image from "next/image";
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
        <p key={p.slice(0, 24)} className="text-base sm:text-lg leading-relaxed" style={{ fontFamily: "var(--font-ui)", color: "var(--ink-soft)" }}>
          {p}
        </p>
      ))}
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <h2 id={id} className="mb-4 scroll-mt-28 text-[13px] font-medium" style={{ ...ui, color: "var(--accent-rose)" }}>
      {children}
    </h2>
  );
}

function EventGallery({ id, title, photos }: { id: string; title: string; photos: EventPhoto[] }): React.JSX.Element {
  return (
    <section aria-labelledby={id} className="mt-6">
      <h3 id={id} className="text-base font-semibold">{title}</h3>
      <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>Photos courtesy of Calum Nguyen</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4">
        {photos.map(({ src, width, height, caption }) => (
          <li key={src} className="min-w-0">
            <figure>
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-md bg-[var(--surface-elevated)] hover:opacity-90"
              >
                <Image src={src} alt={caption} width={width} height={height} className="aspect-[4/3] w-full object-contain" sizes="(max-width: 639px) 44vw, 220px" />
                <span className="sr-only"> (opens full-size photo in a new tab)</span>
              </a>
              <figcaption className="mt-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ActivismPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="activism" />
      <SiteHeader />
      <main className="civic-page mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-3xl flex-1 rounded-2xl px-5 sm:px-10 pt-8 sm:pt-12 pb-10">
        <p className="text-[13px] font-medium" style={{ ...ui, color: "var(--accent)" }}>
          Activism · {ACTIVISM.cause}
        </p>
        <h1
          className="mt-3 text-[2.25rem] sm:text-6xl font-bold leading-[1.05] tracking-[-0.025em]"
          style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}
        >
          {ACTIVISM.title}
        </h1>
        <div className="mt-6">
          <Paragraphs text={ACTIVISM.intro} />
        </div>

        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm underline underline-offset-4">
          <a href="#walkout">Sunset High School Walkout</a>
          <a href="#portland-march">March for Our Lives Portland</a>
          <a href="#press-heading">Coverage</a>
        </nav>

        <section id="walkout" className="mt-10 scroll-mt-28 border-t pt-6" style={{ borderColor: "var(--border)" }} aria-labelledby="walkout-heading">
          <h2 id="walkout-heading" className="text-2xl font-semibold">Sunset High School Walkout</h2>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>March 14, 2018 · Sunset High School, Oregon</p>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            Sunset High School students joined the wave of school walkouts calling for action on gun violence after the Parkland shooting. Oregon students walked out of class ten days before the Portland march.
          </p>
          <figure className="mt-5">
            <Image src="/activism/sunset-walkout.jpg" alt="Students gathering with a Sunset Wants Action sign at the Sunset High School walkout" width={1260} height={811} className="h-auto w-full" sizes="(max-width: 768px) 94vw, 688px" />
            <figcaption className="mt-2 text-xs" style={{ color: "var(--muted)" }}>Sunset High School walkout · Photo courtesy of Calum Nguyen</figcaption>
          </figure>
          <a className="mt-3 inline-block text-sm underline underline-offset-4" href="https://www.wweek.com/news/2018/03/24/enough-is-enough-thousands-of-teenagers-march-through-downtown-portland-demanding-gun-control-and-an-end-to-school-shootings/">Read the local coverage from Willamette Week</a>
          <EventGallery id="walkout-photos" title="Photos from the walkout" photos={WALKOUT_PHOTOS} />
        </section>

        <section id="portland-march" className="mt-10 scroll-mt-28 border-t pt-6" style={{ borderColor: "var(--border)" }} aria-labelledby="march-heading">
          <div className="flex flex-wrap items-center gap-4">
            <Image src="/activism/march-for-our-lives.svg" alt="March for Our Lives 2018 logo" width={96} height={64} unoptimized className="rounded bg-white p-2" />
            <div>
              <h2 id="march-heading" className="text-2xl font-semibold">March for Our Lives Portland</h2>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>March 24, 2018 · Portland, Oregon</p>
            </div>
          </div>
          <figure className="mt-5">
            <Image src="/activism/portland-march.jpg" alt="March for Our Lives demonstrators in Portland on March 24, 2018" width={1440} height={810} className="h-auto w-full" sizes="(max-width: 768px) 94vw, 688px" />
            <figcaption className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
              Photo by <a className="underline" href="https://commons.wikimedia.org/wiki/File:March_for_Our_Lives,_PDX,_2018_-_29.jpg">Another Believer</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Resized
            </figcaption>
          </figure>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <figure>
              <Image src="/activism/portland-calum.jpg" alt="Calum Nguyen holding a microphone onstage in Portland" width={1260} height={819} className="h-auto w-full" sizes="(max-width: 640px) 94vw, 344px" />
              <figcaption className="mt-2 text-xs" style={{ color: "var(--muted)" }}>Calum Nguyen at Pioneer Courthouse Square · Photo courtesy of Calum Nguyen</figcaption>
            </figure>
            <figure>
              <Image src="/activism/portland-organizers.jpg" alt="Student organizers lined up onstage at March for Our Lives Portland" width={1260} height={862} className="h-auto w-full" sizes="(max-width: 640px) 94vw, 344px" />
              <figcaption className="mt-2 text-xs" style={{ color: "var(--muted)" }}>Student organizers onstage · Photo courtesy of Calum Nguyen</figcaption>
            </figure>
          </div>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--ink-soft)" }}>Portugal. The Man performed at the rally, with a guest appearance by Black Thought of The Roots.</p>
          <EventGallery id="portland-photos" title="Photos from the rally" photos={MARCH_PHOTOS} />
        </section>

        <section className="mt-8" aria-labelledby="role-heading">
          <SectionTitle id="role-heading">Calum’s role</SectionTitle>
          <p className="mb-2 text-xl" style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}>
            {ACTIVISM.role.title}
          </p>
          <Paragraphs text={ACTIVISM.role.detail} />
        </section>

        <figure className="mt-10 border-l-2 pl-5 sm:pl-6" style={{ borderColor: "var(--accent-rose)" }}>
          <blockquote
            className="text-2xl sm:text-3xl font-medium leading-snug tracking-tight"
            style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}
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
              <dd className="mt-0.5 text-[16px]" style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}>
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
                        style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}
                      >
                        {c.title}
                      </span>
                      {c.excerpt ? <span className="mt-1 block text-sm" style={{ color: "var(--ink-soft)" }}><mark className="bg-[var(--accent-soft)] text-[var(--ink)]">Calum Nguyen</mark> · {c.excerpt}</span> : null}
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
          <p className="text-base sm:text-lg leading-relaxed" style={{ fontFamily: "var(--font-ui)", color: "var(--ink-soft)" }}>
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
          <h2 id="help-heading" className="text-xl sm:text-2xl tracking-tight" style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}>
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
