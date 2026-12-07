export const siteConfig = {
  name: "Calum Nguyen",
  description: "memento-mori: poems, late-night notes, and quiet things by Calum Nguyen.",
  url: "https://www.calumnguyen.com",
  ogImage: "/seo/og-image.png",
  links: {
    twitter: "https://twitter.com/calumnguyen",
    linkedin: "https://www.linkedin.com/in/calum-nguyen/",
  },
  keywords: [
    "Calum Nguyen",
    "memento-mori",
    "poetry",
    "personal essays",
    "Vietnamese poetry",
    "bilingual writing",
    "train of thoughts",
    "author",
    "USC alumnus",
    "software builder",
  ],
  authors: [
    {
      name: "Calum Nguyen",
      title: "Writer & Technologist",
      linkedin: "https://www.linkedin.com/in/calum-nguyen/",
      github: "https://github.com/calumnguyen/",
      bio: "University of Southern California graduate (Philosophy, Politics, and Law; French). Writing poems and late-night notes while building software across California and Ho Chi Minh City.",
    },
  ],
  services: [
    {
      name: "Global Visa and Travel Authorization",
      description: "Visa and Travel Authorization Services to over 40 destinations globally.",
      url: "https://worldmaxxing.com",
    },
    {
      name: "Travel Insurance",
      description: "Comprehensive travel insurance coverage available to over 40 destinations worldwide.",
    },
    {
      name: "International eSim Service",
      description: "Stay connected across borders with our international eSim service, available to over 40 destinations globally.",
    },
  ],
};

export const generateMetadata = {
  metadataBase: new URL(siteConfig.url),
  
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "memento-mori by Calum Nguyen: poems, late-night notes, and quiet things",
      },
    ],
  },
  
  twitter: {
    card: "summary_large_image",
    site: "@calumnguyen", // Update with actual handle
    creator: "@calumnguyen",
  },
  
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
    },
  },
};

// Structured Data Helpers
export const generateOrganizationSchema = (): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/icon-transparent.png`,
  description: siteConfig.description,
  founder: siteConfig.authors.map(author => ({
    "@type": "Person",
    name: author.name,
    jobTitle: author.title,
    url: author.linkedin,
    description: author.bio,
  })),
  sameAs: [
    siteConfig.links.twitter,
    siteConfig.links.linkedin,
    siteConfig.authors[0]?.linkedin,
    siteConfig.authors[0]?.github,
  ].filter(Boolean),
  address: {
    "@type": "PostalAddress",
    addressCountry: "US",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Customer Service",
    availableLanguage: ["English"],
  },
});

export const generateWebSiteSchema = (): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  publisher: {
    "@type": "Organization",
    name: siteConfig.name,
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/icon-transparent.png`,
    },
  },
});

export const generatePersonSchema = (
  author: typeof siteConfig.authors[0],
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: author.name,
  jobTitle: author.title,
  worksFor: {
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
  },
  url: author.linkedin,
  sameAs: [
    author.linkedin,
    ...(author.github ? [author.github] : []),
  ],
  description: author.bio,
});

export const generateBreadcrumbSchema = (
  items: { name: string; url: string }[],
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: `${siteConfig.url}${item.url}`,
  })),
});

export const generateServiceSchema = (
  service: typeof siteConfig.services[0],
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: service.name,
  description: service.description,
  provider: {
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
  },
  areaServed: {
    "@type": "Place",
    name: "Worldwide",
  },
  ...(service.url && { url: service.url }),
});

