import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { AuthorRoom } from "@/components/write/author-room";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { authorAccess } from "@/lib/author-gate";
import { authorPosts } from "@/lib/author-posts";
import { publishTarget } from "@/lib/github-publish";
import { getPieceSettings, hasPieceStorage } from "@/lib/piece-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Author Room",
  description: "Private writing room for Calum Nguyen.",
  robots: { index: false, follow: false },
};

export default async function WritePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}): Promise<React.JSX.Element> {
  // Older links pointed at tabs; inbox and hobbies have their own pages now.
  const { tab } = await searchParams;
  if (tab === "inbox") redirect("/write/inbox");
  if (tab === "hobbies") redirect("/write/hobbies");

  const access = await authorAccess();
  const target = publishTarget();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        {access === "author" ? (
          <AuthorRoom
            posts={authorPosts()}
            settings={await getPieceSettings()}
            switchesAvailable={hasPieceStorage()}
            publishing={{
              configured: target.configured,
              repo: target.repo,
              branch: target.branch,
            }}
          />
        ) : (
          <SignInPrompt />
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
