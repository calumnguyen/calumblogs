import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { InboxRoom } from "@/components/write/inbox-room";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { authorAccess } from "@/lib/author-gate";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inbox · Author Room",
  robots: { index: false, follow: false },
};

export default async function AuthorInboxPage(): Promise<React.JSX.Element> {
  const access = await authorAccess();
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">{access === "author" ? <InboxRoom /> : <SignInPrompt />}</div>
      <SiteFooter />
    </div>
  );
}
