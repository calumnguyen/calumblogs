import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { AuthorRoom } from "@/components/write/author-room";
import { AuthorLoginGate } from "@/components/write/author-login-gate";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { authorPosts } from "@/lib/author-posts";
import { publishTarget } from "@/lib/github-publish";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Author Room",
  description: "Private writing room for Calum Nguyen.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function WritePage(): Promise<React.JSX.Element> {
  const authed = await isAdminAuthenticated();
  const target = publishTarget();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        {authed ? (
          <AuthorRoom
            posts={authorPosts()}
            publishing={{
              configured: target.configured,
              repo: target.repo,
              branch: target.branch,
            }}
          />
        ) : (
          <AuthorLoginGate />
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
