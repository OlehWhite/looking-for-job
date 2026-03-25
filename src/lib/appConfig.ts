import { SOURCES, TITLE_KEYWORDS } from "@/lib/config";

export type ProfileConfig = {
  name: string;
  title: string;
  experienceYears: number;
  salaryMin: number;
  salaryMax: number;
  remoteOnly: boolean;
  language: "uk" | "en";
};

export const APP = {
  pageTitle: "Job Search",
  refreshLimitPerRun: 25,
  titleKeywords: TITLE_KEYWORDS,
  sources: SOURCES,
  profile: {
    name: "Oleh",
    title: "Middle / Strong Middle Frontend Developer (React / Next.js)",
    experienceYears: 3,
    salaryMin: 1500,
    salaryMax: 3000,
    remoteOnly: true,
    language: "uk",
  } satisfies ProfileConfig,
  target: [
    "Middle / Strong Middle Frontend Developer (React / Next.js)",
    "Remote full-time",
    "Product or strong product-oriented company",
    "Projects: SaaS, e-commerce, real-time systems",
    "Salary: $1500–3000+/month (short-term), $2500+ (target)",
  ],
  notInterested: [
    "Gambling, adult content",
    "Office-only positions",
    "Junior roles / internships",
    "Pure markup / “just HTML/CSS” roles",
    "Positions without React / modern stack",
  ],
  fitCriteriaTable: `| Signal | Good fit | Poor fit |
|---|---|---|
| Role type | Middle / Strong Middle | Junior / unclear level |
| Company type | Product / SaaS | Outsource (low-quality / bodyshop) |
| Remote | Fully remote | Office-required |
| Salary | $1500–3000+ | <$800 |
| Stack | React, Next.js, TypeScript | jQuery, legacy-only |`,
  keyExperience: [
    "3+ years of commercial frontend development",
    "React, Next.js, TypeScript (production experience)",
    "Built SaaS and e-commerce systems (POS, KDS, admin panels, kiosks)",
    "Implemented end-to-end user flows (orders, payments)",
    "Experience with real-time features (WebSockets)",
    "Worked with APIs, state management (Redux, Zustand, React Query)",
    "Focus on production stability, UX, and real-world usage",
  ],
} as const;

