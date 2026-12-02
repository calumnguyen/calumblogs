import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { MessagesView } from "@/components/account/messages-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Messages",
  description: "Your conversations with Calum.",
  robots: { index: false, follow: false },
};

export default function MessagesPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <MessagesView />
      <SiteFooter />
    </div>
  );
}
