import type { Metadata } from "next";
import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { UnsubscribeCard } from "@/components/account/unsubscribe-card";
import { readSubscriberToken } from "@/lib/subscribers";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}): Promise<React.JSX.Element> {
  const { token = "" } = await searchParams;
  const email = readSubscriberToken("unsubscribe", token);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-xl flex-1 px-5 pt-16 pb-10 sm:pt-24">
        <UnsubscribeCard token={token} email={email} />
      </main>
      <SiteFooter />
    </div>
  );
}
