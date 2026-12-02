export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights?: string[];
}

export interface WebProjectItem {
  name: string;
  url: string;
  note?: string;
}

export interface WebProjectGroup {
  group: string;
  description: string;
  items: WebProjectItem[];
}

export const EDUCATION_DATA = {
  institution: "University of Southern California",
  shortName: "USC",
  year: "2022",
  degrees: [
    "B.A. in Philosophy, Politics, and Law",
    "B.A. in French",
  ],
  commencementUrl: "https://www.youtube.com/watch?v=IKIOrehRvDk&t=6710s",
  commencementEmbedUrl:
    "https://www.youtube.com/embed/IKIOrehRvDk?start=6710&autoplay=0&rel=0",
  timestampLabel: "1:51:50 – 1:52:05",
};

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    period: "2025 — Present",
    role: "CTO",
    company: "Lumina Trading LLC",
    location: "California & Ho Chi Minh City",
    summary:
      "Build and manage digital infrastructure for over 8 companies within the Lumina Trading LLC ecosystem.",
  },
  {
    period: "2025",
    role: "GVP Department",
    company: "BIN Corporation Group",
    location: "Ho Chi Minh City, Vietnam",
    summary:
      "Joined the GVP department at BIN Corporation Group after moving back to Ho Chi Minh City.",
  },
  {
    period: "Aug 2023 — Apr 2025",
    role: "General Manager",
    company: "El Pollo Loco",
    location: "California",
    summary:
      "Managed 50+ employees, P&L, training, daily operations, and compliance across two locations.",
    highlights: ["Technology Ambassador Award, El Pollo Loco GM Conference 2024."],
  },
  {
    period: "Jan 2023 — Aug 2023",
    role: "Store Supervisor / Corporate Trainer",
    company: "Lee's Sandwiches",
    location: "California",
    summary:
      "Executed daily operations, P&L oversight, and served as communication and training liaison between corporate and store teams.",
    highlights: ["Two team members followed him to his next job for continued mentorship."],
  },
  {
    period: "Feb 2022 — Nov 2022",
    role: "Settlement Administrator",
    company: "Abramson Labor Group",
    location: "California",
    summary:
      "Managed pre-litigation settlement workflows across 40+ cases monthly.",
    highlights: [
      "Executed over 300 Settlement Agreements totaling more than $500,000 in disbursements.",
      "Redlined agreements and negotiated terms with opposing counsel.",
    ],
  },
  {
    period: "Sep 2021 — Dec 2021",
    role: "Marketing & Ads Intern",
    company: "MAG Jeunes LGBT Paris",
    location: "Paris, France",
    summary:
      "Managed a €10k Google Ads budget alongside event and logistics planning.",
  },
  {
    period: "Aug 2020 — Aug 2021",
    role: "Human Services Specialist",
    company: "Oregon Department of Human Services",
    location: "Oregon, USA",
    summary:
      "Bilingual Vietnamese/English specialist assisting community members with state benefits, healthcare, and food assistance.",
  },
  {
    period: "Apr 2020 — Jul 2021",
    role: "Head of Growth",
    company: "Sutygon",
    location: "Da Nang, Vietnam",
    summary:
      "Led digital business development, customer experience, and marketing strategy.",
    highlights: [
      "Launched a customer loyalty program that added about 1,800 members in a year.",
      "Lifted in-store customer retention by 27% in Q4 2020.",
    ],
  },
  {
    period: "Jan 2018 — Feb 2020",
    role: "Organizer",
    company: "March For Our Lives",
    location: "Portland, Oregon",
    summary:
      "Ran logistics, outreach, and press for March for Our Lives Portland, and spoke to 10,000+ people at the rally.",
    highlights: [
      "Reached out to about 185 organizations and planned town halls with 20 elected officials.",
      "Visited 8 schools to talk with students about gun violence prevention.",
    ],
  },
  {
    period: "Aug 2016 — May 2018",
    role: "Designated Hitter",
    company: "Walgreens",
    location: "Oregon, USA",
    summary:
      "Partnered with pharmacy operations to package, label, and fulfill 150+ weekly prescriptions accurately.",
  },
  {
    period: "Aug 2015 — Apr 2017",
    role: "Shift Manager",
    company: "McDonald's",
    location: "Oregon, USA",
    summary:
      "Led 32 crew members, trained staff across 145+ menu items, and ran daily shifts serving 500+ guests.",
  },
];

export const WEB_PROJECT_GROUPS: WebProjectGroup[] = [
  {
    group: "Lumina Trading LLC Ecosystem",
    description:
      "Global travel authorization, immigration portals, and infrastructure built and maintained end-to-end.",
    items: [
      { name: "luminatradingllc.com", url: "https://luminatradingllc.com" },
      { name: "worldmaxxing.com", url: "https://worldmaxxing.com" },
      { name: "srilanka-immigration.com", url: "https://srilanka-immigration.com" },
      { name: "srilankaemigration.com", url: "https://srilankaemigration.com" },
      { name: "india-immigration.com", url: "https://india-immigration.com" },
      { name: "tanzaniaimmigration.com", url: "https://tanzaniaimmigration.com" },
      { name: "kenya-immigration.com", url: "https://kenya-immigration.com" },
      { name: "indonesia-immigration.com", url: "https://indonesia-immigration.com" },
    ],
  },
  {
    group: "Sutygon Ecosystem",
    description: "Customer portal, internal CRM, and support operations.",
    items: [
      { name: "sutygon.com", url: "https://sutygon.com" },
      { name: "portal.sutygon.com", url: "https://portal.sutygon.com", note: "CRM" },
      { name: "cskh.sutygon.com", url: "https://cskh.sutygon.com", note: "Support" },
    ],
  },
  {
    group: "Independent & Internal Tools",
    description: "Focused utilities and training systems.",
    items: [
      {
        name: "isitscam.worldmaxxing.com",
        url: "https://isitscam.worldmaxxing.com",
        note: "Isitscam Project",
      },
      {
        name: "BudPal CRM & Training Portal",
        url: "/blogs/calumnguyen",
        note: "Internal QSR training & accountability workflow",
      },
    ],
  },
];

export const ARCHIVE_WRITINGS: { title: string; slug: string; year: string }[] = [
  {
    title: "Theoretical Math — Accept the Absurdity or Break Reality",
    slug: "infinity",
    year: "2024",
  },
  {
    title: "Calum's Showcase (QSR Tech Overview)",
    slug: "calumnguyen",
    year: "2024",
  },
];
