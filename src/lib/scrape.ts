import { TITLE_KEYWORDS, SOURCES } from "@/lib/config";
import { APP } from "@/lib/appConfig";
import { loadAnalyses, parseVacanciesMd, saveAnalyses, MD_FILE } from "@/lib/storage";
import { ensureStorageFiles } from "@/lib/initStorage";
import { profileTextForModel } from "@/lib/profileText";
import { promises as fs } from "node:fs";

type FoundVacancy = { section: string; title: string; url: string };
const LOG_FILE = "check.log";

const HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

async function log(line: string) {
  const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
  const msg = `[${ts}] ${line}\n`;
  try {
    await fs.appendFile(LOG_FILE, msg, "utf-8");
  } catch {
    // ignore logging errors
  }
}

function isRelevant(title: string) {
  const t = title.toLowerCase();
  return TITLE_KEYWORDS.some((kw) => t.includes(kw));
}

function isRelevantInText(text: string) {
  const t = text.toLowerCase();
  return TITLE_KEYWORDS.some((kw) => t.includes(kw));
}

async function fetchHtml(url: string) {
  const r = await fetch(url, { headers: HEADERS, cache: "no-store" });
  if (!r.ok) throw new Error(`Fetch failed ${r.status} for ${url}`);
  return await r.text();
}

async function existingUrls(): Promise<Set<string>> {
  try {
    const md = await fs.readFile(MD_FILE, "utf-8");
    const matches = md.matchAll(/\((https?:\/\/[^)]+)\)/g);
    return new Set(Array.from(matches, (m) => m[1]));
  } catch {
    return new Set();
  }
}

export async function scrapeDou(url: string): Promise<FoundVacancy[]> {
  const html = await fetchHtml(url);
  const existing = await existingUrls();
  const out: FoundVacancy[] = [];

  const reAbs =
    /href="(https:\/\/jobs\.dou\.ua\/companies\/[^/]+\/vacancies\/\d+\/)[^"]*"[^>]*>\s*([^<]+)/g;
  for (const m of html.matchAll(reAbs)) {
    const vUrl = m[1];
    const title = (m[2] || "").trim();
    if (!title || existing.has(vUrl) || !isRelevant(title)) continue;
    out.push({ section: "DOU", title, url: vUrl });
  }

  const reRel = /href="(\/companies\/[^/]+\/vacancies\/\d+\/)[^"]*"[^>]*>\s*([^<]{5,})/g;
  for (const m of html.matchAll(reRel)) {
    const vUrl = `https://jobs.dou.ua${m[1]}`;
    const title = (m[2] || "").trim();
    if (!title || existing.has(vUrl) || !isRelevant(title)) continue;
    if (!out.some((x) => x.url === vUrl)) out.push({ section: "DOU", title, url: vUrl });
  }

  return out;
}

export async function scrapeWorkUa(url: string): Promise<FoundVacancy[]> {
  const html = await fetchHtml(url);
  const existing = await existingUrls();
  const out: FoundVacancy[] = [];

  const re = /<a[^>]*href="(\/en\/jobs\/(\d+)\/)"[^>]*>\s*([^<]{10,})/g;
  for (const m of html.matchAll(re)) {
    const vUrl = `https://www.work.ua${m[1]}`;
    const title = (m[3] || "").trim();
    if (!title || existing.has(vUrl) || !isRelevant(title)) continue;
    out.push({ section: "Work.ua", title, url: vUrl });
  }

  return out;
}

export async function scrapeDjinni(url: string): Promise<FoundVacancy[]> {
  const html = await fetchHtml(url);
  const existing = await existingUrls();
  const out: FoundVacancy[] = [];

  // Djinni search pages often render vacancy cards client-side.
  // However, they include structured data with JobPosting items in the HTML.
  // We extract title+url pairs from that JSON.
  const re = /"@type":\s*"JobPosting"[\s\S]*?"title":\s*"([^"]+)"[\s\S]*?"url":\s*"(https?:\/\/djinni\.co\/jobs\/[^"]+?)"/g;
  for (const m of html.matchAll(re)) {
    const title = (m[1] || "").trim();
    const vUrl = (m[2] || "").trim();
    if (!title || !vUrl) continue;
    if (existing.has(vUrl)) continue;
    // Keep relevance check, but allow the surrounding JSON blob too (category/tags may be present there).
    if (!isRelevant(title) && !isRelevantInText(m[0]) && !url.includes("keyword-")) continue;
    out.push({ section: "Djinni", title, url: vUrl });
  }

  return out;
}

export async function appendToVacanciesMd(section: string, title: string, url: string) {
  const raw = await fs.readFile(MD_FILE, "utf-8");
  if (raw.includes(url)) return;
  const today = new Intl.DateTimeFormat("uk-UA", { day: "2-digit", month: "2-digit" })
    .format(new Date())
    .replace("/", ".");
  const newLine = `- [${title}](${url}) *(${today})*`;

  const lines = raw.split("\n");
  let inSection = false;
  let insertIdx: number | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === `## ${section}`) {
      inSection = true;
      continue;
    }
    if (inSection) {
      if (line.startsWith("## ") || line.trim() === "---") {
        insertIdx = i;
        break;
      }
      if (line.startsWith("- [")) insertIdx = i + 1;
    }
  }

  if (insertIdx == null) {
    lines.push("", `## ${section}`, "", newLine, "");
  } else {
    lines.splice(insertIdx, 0, newLine);
  }

  const todayFull = new Intl.DateTimeFormat("en-CA").format(new Date()); // YYYY-MM-DD
  const updated = lines.join("\n").replace(/Updated: \d{4}-\d{2}-\d{2}/, `Updated: ${todayFull}`);
  await fs.writeFile(MD_FILE, updated, "utf-8");
}

async function fetchPageText(url: string): Promise<string> {
  try {
    const html = await fetchHtml(url);
    // quick-n-dirty visible text extraction
    const noScript = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ");
    const text = noScript
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text.slice(0, 5000);
  } catch (e) {
    const msg = `Failed to fetch: ${String(e)}`;
    await log(`[FETCH_FAIL] ${url} :: ${msg}`);
    return msg;
  }
}

async function groqAnalyze(args: { title: string; url: string; profile: string; pageText: string }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;

  const lang = "українською";
  const prompt = `Analyze this vacancy for the candidate based on their profile.

PROFILE:
${args.profile}

VACANCY: ${args.title}
URL: ${args.url}

PAGE TEXT:
${args.pageText}

Respond ONLY in JSON format (no markdown, no \`\`\`):
{
  "score": <number 1-10>,
  "summary": "<2-3 sentences ${lang}: what company does, why it fits/doesn't fit>",
  "type": "<company type briefly>",
  "salary": "<salary or 'Not specified'>",
  "remote": "<work format>",
  "published": "<vacancy publication date if on the page, format DD.MM.YYYY, or ''>",
  "status": "<'active' if open, 'inactive' if closed/archived>"
}`;

  const body = {
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
    temperature: 0.3,
  };

  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });

  if (r.status === 429) throw new Error("Groq rate limited (429)");
  if (!r.ok) throw new Error(`Groq error ${r.status}`);
  const json = (await r.json()) as any;
  const text = String(json?.choices?.[0]?.message?.content || "").trim();
  const cleaned = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as {
    score: number;
    summary: string;
    type: string;
    salary: string;
    remote: string;
    published: string;
    status: string;
  };
}

function groqBackoffMs(attempt: number) {
  // Similar to the old Python behavior: 30s, 60s, 90s…
  return 30_000 * attempt;
}

export async function refreshNow() {
  await ensureStorageFiles();
  const found: FoundVacancy[] = [];

  for (const [name, cfg] of Object.entries(SOURCES)) {
    if (!cfg.enabled) continue;
    try {
      if (name === "DOU") found.push(...(await scrapeDou(cfg.url)));
      else if (name === "Work.ua") found.push(...(await scrapeWorkUa(cfg.url)));
      else if (name === "Djinni") found.push(...(await scrapeDjinni(cfg.url)));
    } catch {
      // keep going even if one board fails
    }
  }

  // dedupe
  const seen = new Set<string>();
  const unique = found.filter((v) => (seen.has(v.url) ? false : (seen.add(v.url), true)));

  const analyses = await loadAnalyses();
  const profile = profileTextForModel();

  let added = 0;
  for (const v of unique.slice(0, APP.refreshLimitPerRun)) {
    let result = analyses[v.url];
    if (!result) {
      const pageText = await fetchPageText(v.url);
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const a = await groqAnalyze({ title: v.title, url: v.url, profile, pageText });
          if (a) result = a;
          break;
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          await log(`[GROQ_FAIL] attempt=${attempt}/3 ${v.url} :: ${msg}`);
          if (msg.includes("429") && attempt < 3) {
            // simple backoff
            await new Promise((r) => setTimeout(r, groqBackoffMs(attempt)));
            continue;
          }
          break;
        }
      }
    }

    if (result) {
      analyses[v.url] = result;
      if (typeof result.score === "number" && result.score <= 2) continue;
    }

    await appendToVacanciesMd(v.section, v.title, v.url);
    added++;
  }

  await saveAnalyses(analyses);
  return { found: unique.length, added };
}

export async function analyzeMissing(args?: { source?: string; limit?: number }) {
  await ensureStorageFiles();
  const limit = args?.limit ?? 25;
  const source = args?.source;

  const analyses = await loadAnalyses();
  const profile = profileTextForModel();
  const sections = await parseVacanciesMd();

  const candidates = sections
    .filter((s) => !source || s.name === source)
    .flatMap((s) => s.items.map((v) => ({ section: s.name, v })))
    .filter(({ v }) => !analyses[v.url]);

  let analyzed = 0;
  for (const { v } of candidates.slice(0, limit)) {
    const pageText = await fetchPageText(v.url);
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const a = await groqAnalyze({ title: v.title, url: v.url, profile, pageText });
        if (a) {
          analyses[v.url] = a;
          analyzed++;
        }
        break;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        await log(`[GROQ_FAIL] analyzeMissing attempt=${attempt}/3 ${v.url} :: ${msg}`);
        if (msg.includes("429") && attempt < 3) {
          await new Promise((r) => setTimeout(r, groqBackoffMs(attempt)));
          continue;
        }
        break;
      }
    }
  }

  await saveAnalyses(analyses);
  return { candidates: candidates.length, analyzed };
}

