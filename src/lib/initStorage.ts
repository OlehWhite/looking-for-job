import { promises as fs } from "node:fs";
import { APP } from "@/lib/appConfig";
import { ANALYSES_FILE, MD_FILE } from "@/lib/storage";

async function exists(path: string) {
  try {
    await fs.access(path);
    return true;
  } catch {
    return false;
  }
}

export async function ensureStorageFiles() {
  const today = new Intl.DateTimeFormat("en-CA").format(new Date()); // YYYY-MM-DD

  if (!(await exists(ANALYSES_FILE))) {
    await fs.writeFile(ANALYSES_FILE, "{}", "utf-8");
  }

  if (await exists(MD_FILE)) return;

  const lines: string[] = [];
  lines.push(`# ${APP.profile.title} — Vacancies`);
  lines.push("");
  lines.push(`Search started: ${today}`);
  lines.push(`Updated: ${today}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  for (const [name, cfg] of Object.entries(APP.sources)) {
    if (!cfg.enabled) continue;
    lines.push(`## ${name}`);
    lines.push("");
    lines.push(`- [All vacancies](${cfg.url})`);
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push("## Search URLs");
  lines.push("");
  for (const [name, cfg] of Object.entries(APP.sources)) {
    if (!cfg.enabled) continue;
    lines.push(`- ${name}: ${cfg.url}`);
  }
  lines.push("");

  await fs.writeFile(MD_FILE, lines.join("\n"), "utf-8");
}

