import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { AuthorRoom } from "@/components/write/author-room";
import { notFound } from "next/navigation";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { isAuthorEmail } from "@/lib/admin-auth";
import { getVisitorEmail } from "@/lib/visitor-auth";
import { authorPosts } from "@/lib/author-posts";
import { hasHobbyStorage } from "@/lib/hobby-store";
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
  const email = await getVisitorEmail();
  const authed = isAuthorEmail(email);
  // Signed in as someone else: there's nothing here for them.
  if (email && !authed) notFound();
  const target = publishTarget();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        {authed ? (
          <AuthorRoom
            posts={authorPosts()}
            hobbiesAvailable={hasHobbyStorage()}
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
