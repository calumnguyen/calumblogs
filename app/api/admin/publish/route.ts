import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-guards";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { SLUG_PATTERN } from "@/lib/author-draft";
import { revalidatePath } from "next/cache";
import { allProjects } from "contentlayer/generated";
import {
  commitFile,
  contentPath,
  deleteFile,
  existingSha,
  publishTarget,
  requestRedeploy,
} from "@/lib/github-publish";
import { getPieceSettings, hasPieceStorage, savePieceSettings } from "@/lib/piece-settings";

export const dynamic = "force-dynamic";

const MAX_BYTES = 200_000;

/**
 * POST { slug, mdx, overwrite } — commits the piece to the repo. Author only.
 * Refuses to replace an existing file unless `overwrite` (an edit) is set.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }

  const target = publishTarget();
  if (!target.configured) {
    return NextResponse.json(
      { error: "Publishing isn’t connected on this deployment yet." },
      { status: 503 },
    );
  }

  let body: { slug?: unknown; mdx?: unknown; overwrite?: unknown };
  try {
    body = await readJsonObject(request);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const slug = typeof body.slug === "string" ? body.slug : "";
  const mdx = typeof body.mdx === "string" ? body.mdx : "";
  const overwrite = body.overwrite === true;

  if (!SLUG_PATTERN.test(slug) || slug.length > 80) {
    return NextResponse.json(
      { error: "The URL name can only use a–z, 0–9 and dashes." },
      { status: 400 },
    );
  }
  if (!mdx.startsWith("---\n") || Buffer.byteLength(mdx, "utf8") > MAX_BYTES) {
    return NextResponse.json({ error: "That piece can’t be published as is." }, { status: 400 });
  }

  const path = contentPath(slug);
  try {
    const sha = await existingSha(target, path);
    if (sha && !overwrite) {
      return NextResponse.json(
        { error: `“${slug}” already exists. Pick another URL name, or edit that piece from the library.` },
        { status: 409 },
      );
    }
    const { commitUrl } = await commitFile(
      target,
      path,
      mdx,
      `${sha ? "content: update" : "content: publish"} ${slug}`,
      sha,
    );
    await syncSwitches(slug, mdx);
    const redeploying = await requestRedeploy();
    return NextResponse.json({ ok: true, path, commitUrl, updated: Boolean(sha), redeploying });
  } catch (error) {
    console.error("[publish]", error);
    return NextResponse.json(
      { error: "GitHub didn’t accept that. Try again in a moment." },
      { status: 502 },
    );
  }
}

/**
 * DELETE ?slug= — removes a site piece's file from the repo. Author only.
 * It's hidden at once, and gone from the site after the redeploy.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Author only." }, { status: 401 });
  }
  const target = publishTarget();
  if (!target.configured) {
    return NextResponse.json(
      { error: "Deleting a piece needs GitHub connected. You can hide it for now." },
      { status: 503 },
    );
  }
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  if (!SLUG_PATTERN.test(slug) || !allProjects.some((p) => p.slug === slug)) {
    return NextResponse.json({ error: "No piece with that name." }, { status: 404 });
  }

  const path = contentPath(slug);
  try {
    const sha = await existingSha(target, path);
    if (!sha) return NextResponse.json({ error: "That piece is already gone." }, { status: 404 });
    // Off the site right away; the file goes in the commit below.
    if (hasPieceStorage()) {
      const settings = await getPieceSettings();
      await savePieceSettings({ ...settings, hidden: { ...settings.hidden, [slug]: true } });
    }
    const { commitUrl } = await deleteFile(target, path, `content: delete ${slug}`, sha);
    revalidatePath("/", "layout");
    const redeploying = await requestRedeploy();
    return NextResponse.json({ ok: true, commitUrl, redeploying });
  } catch (error) {
    console.error("[publish] delete", error);
    return NextResponse.json({ error: "GitHub didn’t accept that. Try again in a moment." }, { status: 502 });
  }
}

/**
 * The editor's Featured / Visible choices win right away, without waiting
 * for the redeploy that picks up the new frontmatter.
 */
async function syncSwitches(slug: string, mdx: string): Promise<void> {
  if (!hasPieceStorage()) return;
  try {
    const front = mdx.slice(0, mdx.indexOf("\n---", 4) + 1);
    const settings = await getPieceSettings();
    await savePieceSettings({
      ...settings,
      featured: { ...settings.featured, [slug]: /^featured:\s*true\s*$/m.test(front) },
      hidden: { ...settings.hidden, [slug]: /^published:\s*false\s*$/m.test(front) },
    });
  } catch (error) {
    console.error("[publish] Could not sync quick switches", error);
  }
}
