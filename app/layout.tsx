import type { Metadata, Viewport } from "next";
import "@fontsource/spectral/300.css";
import "@fontsource/spectral/400.css";
import "@fontsource/spectral/500.css";
import "@fontsource/spectral/600.css";
import "@fontsource/spectral/400-italic.css";
import "@fontsource/spectral/500-italic.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/bricolage-grotesque/400.css";
import "@fontsource/bricolage-grotesque/500.css";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/petrona/400.css";
import "@fontsource/petrona/500.css";
import "@fontsource/petrona/600.css";
import "@fontsource/petrona/400-italic.css";
import "@fontsource/petrona/500-italic.css";
import "./globals.css";
import { siteConfig, generateMetadata } from "@/lib/seo-config";
import { VariantProvider } from "@/components/theme/variant-provider";
import { VariantSwitcher } from "@/components/theme/variant-switcher";
import { SkipLink } from "@/components/a11y/skip-link";
import { MotionPreference } from "@/components/a11y/motion-preference";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { CornerHints } from "@/components/onboarding/corner-hints";
import { SupportBanner } from "@/components/support/support-banner";
import { AudienceProvider } from "@/components/audience/audience-provider";
import { ReadingHistoryProvider } from "@/components/account/reading-history-provider";
import { AccountProvider } from "@/components/account/account-provider";
import { BotanicalAtmosphere } from "@/components/botanical/botanical-atmosphere";
import { AUDIENCE_BOOT_SCRIPT } from "@/lib/audience";
import {
  HumanCheck,
  HUMAN_CHECK_BOOT_SCRIPT,
} from "@/components/gate/human-check";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the floating switcher sit above the iPhone home indicator.
  viewportFit: "cover",
  themeColor: "#12110f",
};

export const metadata: Metadata = {
  metadataBase: generateMetadata.metadataBase,
  title: {
    default: `${siteConfig.name} · memento-mori`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: siteConfig.authors.map((author) => ({
    name: author.name,
    url: author.linkedin,
  })),
  creator: siteConfig.authors[0]?.name,
  openGraph: {
    ...generateMetadata.openGraph,
    title: `${siteConfig.name} · memento-mori`,
    description: siteConfig.description,
  },
  twitter: {
    ...generateMetadata.twitter,
    title: `${siteConfig.name} · memento-mori`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: generateMetadata.robots,
  icons: {
    icon: [
      { url: "/seo/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/seo/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/seo/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "android-chrome-192x192",
        url: "/seo/android-chrome-192x192.png",
      },
      {
        rel: "android-chrome-512x512",
        url: "/seo/android-chrome-512x512.png",
      },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="en" data-variant="midnight" suppressHydrationWarning>
      <head>
        <link rel="canonical" href={siteConfig.url} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=new URLSearchParams(window.location.search).get('v');var s=window.localStorage.getItem('calum-demo-variant');var v=(p==='2'||p==='paper')?'paper':(p==='1'||p==='midnight')?'midnight':(s==='paper'?'paper':'midnight');document.documentElement.dataset.variant=v;}catch(e){}})();`,
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: AUDIENCE_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: HUMAN_CHECK_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">
        <SkipLink />
        <MotionPreference>
        <VariantProvider>
          <AudienceProvider>
            <AccountProvider>
              <ReadingHistoryProvider>
                <div className="paper-grain" aria-hidden="true" />
                <BotanicalAtmosphere />
                <SupportBanner />
                {children}
                <VariantSwitcher />
                <HumanCheck />
                <CookieBanner />
                <CornerHints />
              </ReadingHistoryProvider>
            </AccountProvider>
          </AudienceProvider>
        </VariantProvider>
        </MotionPreference>
      </body>
    </html>
  );
}
