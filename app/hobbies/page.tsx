import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { ClaimAudience } from "@/components/audience/audience-provider";
import { ArrowUpRight, CalendarDays, Gamepad2, Music2 } from "lucide-react";
import { HOBBIES, spotifyEmbed } from "@/lib/hobbies";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Off the clock",
  description: "What Calum is listening to, playing, and looking forward to.",
  alternates: { canonical: "/hobbies" },
};

const ui = { fontFamily: "var(--font-ui)" } as const;

function SectionTitle({ id, icon, children }: { id: string; icon: React.ReactNode; children: React.ReactNode }): React.JSX.Element {
  return (
    <h2 id={id} className="mb-4 flex items-center gap-2 text-[13px] font-medium" style={{ ...ui, color: "var(--accent-rose)" }}>
      {icon}
      {children}
    </h2>
  );
}

function Empty({ text }: { text: string }): React.JSX.Element {
  return (
    <p className="border-y py-5 text-[14px]" style={{ ...ui, color: "var(--muted)", borderColor: "var(--border)" }}>
      {text}
    </p>
  );
}

export default function HobbiesPage(): React.JSX.Element {
  const embed = spotifyEmbed(HOBBIES.spotifyPlaylistUrl);
  const iconClass = "size-4";
  return (
    <div className="min-h-screen flex flex-col">
      <ClaimAudience audience="hobbies" />
      <SiteHeader />
      <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-3xl flex-1 rounded-2xl px-5 sm:px-10 pt-8 sm:pt-12 pb-10">
        <p className="mb-3 text-[13px] font-medium" style={{ ...ui, color: "var(--accent)" }}>
          Hobbies
        </p>
        <h1
          className="text-[2.25rem] sm:text-6xl font-normal leading-[1.05] tracking-[-0.025em]"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
        >
          Off the clock
        </h1>
        <p className="mt-4 text-base sm:text-lg" style={{ fontFamily: "var(--font-body)", color: "var(--ink-soft)" }}>
          What I’m listening to, playing, and looking forward to.
        </p>

        <section className="mt-12" aria-labelledby="music-heading">
          <SectionTitle id="music-heading" icon={<Music2 className={iconClass} aria-hidden="true" />}>
            On repeat
          </SectionTitle>
          {embed ? (
            <iframe
              title="Calum's current Spotify playlist"
              src={embed}
              className="h-[380px] w-full rounded-xl border-0"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            />
          ) : (
            <Empty text="Playlist coming soon." />
          )}
        </section>

        <section className="mt-12" aria-labelledby="games-heading">
          <SectionTitle id="games-heading" icon={<Gamepad2 className={iconClass} aria-hidden="true" />}>
            Games
          </SectionTitle>
          {HOBBIES.games.length === 0 ? (
            <Empty text="Game stats coming soon." />
          ) : (
            <ul className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
              {HOBBIES.games.map((g) => (
                <li key={g.name} className="py-4" style={{ borderColor: "var(--border)" }}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-lg" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                      {g.name}
                    </p>
                    {g.url ? (
                      <a href={g.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-1 text-[13px] underline underline-offset-4" style={{ ...ui, color: "var(--ink-soft)" }}>
                        Profile <ArrowUpRight className="size-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                  {g.handle ?? g.platform ? (
                    <p className="text-[12px]" style={{ ...ui, color: "var(--muted)" }}>
                      {[g.handle, g.platform].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                  <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {g.stats.map((s) => (
                      <div key={s.label}>
                        <dt className="text-[12px]" style={{ ...ui, color: "var(--muted)" }}>{s.label}</dt>
                        <dd className="text-xl tabular-nums" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12" aria-labelledby="events-heading">
          <SectionTitle id="events-heading" icon={<CalendarDays className={iconClass} aria-hidden="true" />}>
            Events I’m eyeing
          </SectionTitle>
          {HOBBIES.events.length === 0 ? (
            <Empty text="Nothing on the calendar yet." />
          ) : (
            <ul className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
              {HOBBIES.events.map((e) => (
                <li key={`${e.name}-${e.date}`} className="flex items-start justify-between gap-4 py-4" style={{ borderColor: "var(--border)" }}>
                  <span>
                    <span className="block text-[12px] tabular-nums" style={{ ...ui, color: "var(--muted)" }}>
                      {e.date} · {e.place}
                    </span>
                    <span className="mt-1 block text-lg leading-snug" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                      {e.name}
                    </span>
                  </span>
                  {e.url ? (
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full" style={{ color: "var(--muted)" }} aria-label={`About ${e.name}`}>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
