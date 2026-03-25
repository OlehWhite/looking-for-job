import { promises as fs } from "node:fs";
import path from "node:path";

export type Analysis = {
  score?: number;
  summary?: string;
  type?: string;
  salary?: string;
  remote?: string;
  published?: string;
  status?: string;
};

export type Vacancy = {
  title: string;
  url: string;
  date?: string;
} & Analysis & { score: number | null };

export type Section = { name: string; items: Vacancy[] };

const BASE_DIR = process.cwd();
export const MD_FILE = path.join(BASE_DIR, "vacancies.md");
export const ANALYSES_FILE = path.join(BASE_DIR, "analyses.json");

export async function loadAnalyses(): Promise<Record<string, Analysis>> {
  try {
    const raw = await fs.readFile(ANALYSES_FILE, "utf-8");
    return JSON.parse(raw) as Record<string, Analysis>;
  } catch {
    return {};
  }
}

export async function saveAnalyses(data: Record<string, Analysis>) {
  await fs.writeFile(ANALYSES_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function parseVacanciesMd(): Promise<Section[]> {
  const raw = await fs.readFile(MD_FILE, "utf-8");
  const analyses = await loadAnalyses();

  const sections: Section[] = [];
  let current: Section | null = null;

  for (const line of raw.split("\n")) {
    const h2 = /^## (.+)/.exec(line);
    if (h2) {
      current = { name: h2[1].trim(), items: [] };
      sections.push(current);
      continue;
    }
    if (!current) continue;

    const m = /^- \[(.+?)\]\((.+?)\)\s*(\*\((.+?)\)\*)?/.exec(line);
    if (!m) continue;

    // Hide "meta" links that are not real vacancies.
    // We keep them in vacancies.md as handy shortcuts, but don't show in the UI.
    const title = m[1].trim();
    if (title.toLowerCase() === "all vacancies") continue;

    const url = m[2];
    const a = analyses[url] || {};
    current.items.push({
      title,
      url,
      date: m[4] || "",
      score: typeof a.score === "number" ? a.score : null,
      summary: a.summary || "",
      type: a.type || "",
      salary: a.salary || "",
      remote: a.remote || "",
      published: a.published || "",
      status: a.status || "",
    });
  }

  return sections;
}

export async function removeVacancyFromMd(url: string) {
  const lines = (await fs.readFile(MD_FILE, "utf-8")).split("\n");
  const next = lines.filter((l) => !l.includes(url));
  if (next.length === lines.length) return false;
  await fs.writeFile(MD_FILE, next.join("\n"), "utf-8");

  const analyses = await loadAnalyses();
  if (analyses[url]) {
    delete analyses[url];
    await saveAnalyses(analyses);
  }
  return true;
}

