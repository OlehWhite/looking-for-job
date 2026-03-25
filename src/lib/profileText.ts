import { APP } from "@/lib/appConfig";

export function profileTextForModel() {
  const p = APP.profile;

  const lines: string[] = [];
  lines.push(`# ${p.name} — Vacancy Analysis Profile`);
  lines.push("");
  lines.push("## Target");
  for (const t of APP.target) lines.push(`- ${t}`);
  lines.push(`- Salary: $${p.salaryMin}–${p.salaryMax}+/month`);
  lines.push("");
  lines.push("## Not interested");
  for (const n of APP.notInterested) lines.push(`- ${n}`);
  lines.push("");
  lines.push("## Fit criteria");
  lines.push(APP.fitCriteriaTable.trim());
  lines.push("");
  lines.push("## Key experience for matching");
  for (const k of APP.keyExperience) lines.push(`- ${k}`);
  lines.push("");
  lines.push("## Scoring guide");
  lines.push(`- 8-10: Strong match — product company, React/Next, $${p.salaryMin}+, remote`);
  lines.push("- 6-7: Good — mostly matches, minor gaps");
  lines.push("- 4-5: Consider — some red flags (salary, stack, unclear product)");
  lines.push("- 1-3: Skip —");
  lines.push("");
  return lines.join("\n");
}

