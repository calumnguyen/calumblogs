import { SiteHeader } from "@/components/editorial/site-header";
import { SiteFooter } from "@/components/editorial/site-footer";
import { AccountPortal } from "@/components/account/account-portal";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account",
  description: "Your saved pieces and account details.",
  robots: { index: false, follow: false },
};

export default function AccountPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <AccountPortal />
      <SiteFooter />
    </div>
  );
}
