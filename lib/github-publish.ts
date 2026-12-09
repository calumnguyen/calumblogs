/**
 * Publishing = committing content/projects/<slug>.mdx to the repo through the
 * GitHub contents API. Vercel then rebuilds and the piece goes live.
 *
 * Needs GITHUB_CONTENT_TOKEN (a fine-grained token with Contents: read & write
 * on this repo only). Optional: GITHUB_CONTENT_REPO ("owner/name") and
 * GITHUB_CONTENT_BRANCH (defaults to the branch this deployment was built from).
 *
 * Vercel won't build a commit whose author isn't on the Vercel team, and the
 * commits here are authored by whoever owns the token. So after each content
 * commit we also call a Vercel Deploy Hook (VERCEL_DEPLOY_HOOK_URL), which
 * builds the branch's latest commit regardless of who wrote it.
 */

export interface PublishTarget {
  configured: boolean;
  repo: string;
  branch: string;
}

/** An env var's trimmed value, or undefined when unset or blank. */
function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  if (!value) return undefined;
  return value;
}

export function publishTarget(): PublishTarget {
  return {
    configured: env("GITHUB_CONTENT_TOKEN") !== undefined,
    repo: env("GITHUB_CONTENT_REPO") ?? "calumnguyen/calumblogs",
    branch: env("GITHUB_CONTENT_BRANCH") ?? env("VERCEL_GIT_COMMIT_REF") ?? "main",
  };
}

export const contentPath = (slug: string): string => `content/projects/${slug}.mdx`;

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${env("GITHUB_CONTENT_TOKEN") ?? ""}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "memento-mori-author-room",
  };
}

function fileUrl(target: PublishTarget, path: string): string {
  return `https://api.github.com/repos/${target.repo}/contents/${path}`;
}

/** The file's blob sha on the target branch, or null if it doesn't exist. */
export async function existingSha(
  target: PublishTarget,
  path: string,
): Promise<string | null> {
  const res = await fetch(
    `${fileUrl(target, path)}?ref=${encodeURIComponent(target.branch)}`,
    { headers: headers(), cache: "no-store" },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub lookup failed (${String(res.status)})`);
  const data = (await res.json()) as { sha?: string };
  return data.sha ?? null;
}

export async function commitFile(
  target: PublishTarget,
  path: string,
  content: string,
  message: string,
  sha: string | null,
): Promise<{ commitUrl: string | null }> {
  const res = await fetch(fileUrl(target, path), {
    method: "PUT",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      content: Buffer.from(content, "utf8").toString("base64"),
      branch: target.branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) throw new Error(`GitHub commit failed (${String(res.status)})`);
  const data = (await res.json()) as { commit?: { html_url?: string } };
  return { commitUrl: data.commit?.html_url ?? null };
}

/** Removes a file from the target branch (it stays in the repo's history). */
export async function deleteFile(
  target: PublishTarget,
  path: string,
  message: string,
  sha: string,
): Promise<{ commitUrl: string | null }> {
  const res = await fetch(fileUrl(target, path), {
    method: "DELETE",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ message, sha, branch: target.branch }),
  });
  if (!res.ok) throw new Error(`GitHub delete failed (${String(res.status)})`);
  const data = (await res.json()) as { commit?: { html_url?: string } };
  return { commitUrl: data.commit?.html_url ?? null };
}

/**
 * Asks Vercel to rebuild through the deploy hook. Never throws: the commit
 * already landed, so a missed hook only means waiting for the next deploy.
 */
export async function requestRedeploy(): Promise<boolean> {
  const hook = env("VERCEL_DEPLOY_HOOK_URL");
  if (!hook?.startsWith("https://api.vercel.com/")) return false;
  try {
    const res = await fetch(hook, { method: "POST", cache: "no-store" });
    if (!res.ok) console.error(`[publish] Deploy hook answered ${String(res.status)}`);
    return res.ok;
  } catch (error) {
    console.error("[publish] Deploy hook failed", error);
    return false;
  }
}
