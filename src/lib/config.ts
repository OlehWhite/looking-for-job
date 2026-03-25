export type SourceConfig = { enabled: boolean; url: string };

export const TITLE_KEYWORDS = [
  "frontend",
  "front-end",
  "react",
  "next",
  "next.js",
  "nextjs",
  "typescript",
  "ts",
  "fullstack",
  "full-stack",
  "node",
  "node.js",
  "nodejs",
  "javascript",
  "js",
];

export const SOURCES: Record<string, SourceConfig> = {
  Djinni: { enabled: true, url: "https://djinni.co/jobs/keyword-react/" },
  DOU: { enabled: true, url: "https://jobs.dou.ua/vacancies/?search=React" },
  "Work.ua": { enabled: true, url: "https://www.work.ua/en/jobs-react/" },
  "Robota.ua": { enabled: false, url: "https://robota.ua/zapros/react" },
};

