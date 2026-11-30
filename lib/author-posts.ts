import { allProjects, type Project } from "contentlayer/generated";
import {
  countWords,
  readingMinutes,
  type AuthorDraft,
  type AuthorPost,
  type DraftKind,
  type DraftLang,
} from "@/lib/author-draft";

function asKind(raw?: string): DraftKind {
  return raw === "poem" || raw === "essay" || raw === "archive" || raw === "case-study"
    ? raw
    : "note";
}

function asLang(raw?: string): DraftLang {
  return raw === "vi" || raw === "bilingual" ? raw : "en";
}

/** Every piece in content/projects, hidden ones included, newest first. */
export function authorPosts(): AuthorPost[] {
  return allProjects
    .map((p): AuthorPost => {
      const words = countWords(p.body.raw);
      return {
        slug: p.slug,
        title: p.title,
        description: p.description,
        date: p.date,
        kind: p.kind ?? "note",
        lang: p.lang ?? "en",
        location: p.location,
        visible: p.published !== false,
        featured: Boolean(p.featured),
        words,
        minutes: readingMinutes(words),
      };
    })
    .sort((a, b) => {
      const ta = a.date ? new Date(a.date).getTime() : 0;
      const tb = b.date ? new Date(b.date).getTime() : 0;
      return tb - ta || a.title.localeCompare(b.title);
    });
}

/** Frontmatter the editor doesn't touch but must keep on update. */
const CARRIED = ["excerpt", "coverTone", "series", "audio", "url", "repository"] as const;

function carried(p: Project): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of CARRIED) {
    const value = p[key];
    if (typeof value === "string" && value) out[key] = value;
  }
  return out;
}

/** A published piece, loaded into the editor for revision. */
export function postAsDraft(slug: string): Omit<AuthorDraft, "id" | "updatedAt"> | null {
  const p: Project | undefined = allProjects.find((doc) => doc.slug === slug);
  if (!p) return null;
  return {
    title: p.title,
    body: p.body.raw.trim(),
    kind: asKind(p.kind),
    lang: asLang(p.lang),
    location: p.location ?? "",
    date: p.date ? p.date.slice(0, 10) : "",
    align: p.align === "center" ? "center" : "left",
    featured: Boolean(p.featured),
    visible: p.published !== false,
    slug: p.slug,
    description: p.description,
    editingSlug: p.slug,
    extra: carried(p),
  };
}
