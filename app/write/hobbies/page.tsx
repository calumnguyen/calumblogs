import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { HobbiesManager } from "@/components/write/hobbies-manager";
import { SignInPrompt } from "@/components/write/sign-in-prompt";
import { authorAccess } from "@/lib/author-gate";
import { hasHobbyStorage } from "@/lib/hobby-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hobbies · Author Room",
  robots: { index: false, follow: false },
};

export default async function AuthorHobbiesPage(): Promise<React.JSX.Element> {
  const access = await authorAccess();
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1 flex flex-col">
        {access === "author" ? <HobbiesManager available={hasHobbyStorage()} /> : <SignInPrompt />}
      </div>
      <SiteFooter />
    </div>
  );
}
