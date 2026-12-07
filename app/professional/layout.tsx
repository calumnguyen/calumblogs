import type { Metadata } from "next";
import { professionalShareImage, siteConfig } from "@/lib/seo-config";

const description =
  "Calum Nguyen’s career timeline, led by his role as General Manager at El Pollo Loco, with experience in restaurant operations, staff training, and technology.";

export const metadata: Metadata = {
  title: "Professional Experience",
  description,
  keywords: null,
  openGraph: {
    title: "Professional Experience | Calum Nguyen",
    description,
    url: `${siteConfig.url}/professional`,
    images: [professionalShareImage],
  },
  twitter: {
    card: "summary",
    title: "Professional Experience | Calum Nguyen",
    description,
    images: [professionalShareImage],
  },
  alternates: {
    canonical: `${siteConfig.url}/professional`,
  },
};

export default function ProfessionalLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return <>{children}</>;
}


