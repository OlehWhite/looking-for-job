import type { FilterKey, Section, SortKey, Vacancy } from "@/lib/types";

export function scoreBucket(score: number | null) {
  if (score === null) return "none";
  if (score >= 6) return "hot";
  if (score >= 4) return "ok";
  return "skip";
}

export function parseDateForSort(v: Vacancy) {
  const d = v.published || v.date || "";
  if (!d) return 0;
  const parts = d.split(".");
  if (parts.length === 2) return Number(parts[1]) * 100 + Number(parts[0]);
  if (parts.length === 3) return Number(parts[2]) * 10000 + Number(parts[1]) * 100 + Number(parts[0]);
  return 0;
}

export function matchesQuery(v: Vacancy, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const text = [v.title, v.type, v.summary, v.salary, v.remote].filter(Boolean).join(" ").toLowerCase();
  return text.includes(q);
}

export function passesFilter(v: Vacancy, filter: FilterKey, isNew: (url: string) => boolean) {
  if (filter === "all") return true;
  if (filter === "new") return isNew(v.url);
  const bucket = scoreBucket(v.score);
  return bucket === filter;
}

export function sortItems(items: Vacancy[], sort: SortKey) {
  if (sort === "default") return items;
  const next = [...items];
  if (sort === "score") next.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  if (sort === "date") next.sort((a, b) => parseDateForSort(b) - parseDateForSort(a));
  return next;
}

export function filterAndSortSections(args: {
  data: Section[];
  filter: FilterKey;
  sort: SortKey;
  query: string;
  isNew: (url: string) => boolean;
  source: string;
}) {
  const { data, filter, sort, query, isNew, source } = args;
  return data
    .filter((s) => source === "All sources" || s.name === source)
    .map((s) => ({
      ...s,
      items: sortItems(s.items.filter((v) => passesFilter(v, filter, isNew) && matchesQuery(v, query)), sort),
    }))
    .filter((s) => s.items.length > 0);
}

export function countersFor(data: Section[], isNew: (url: string) => boolean) {
  const c = { all: 0, new: 0, hot: 0, ok: 0, skip: 0 };
  for (const s of data) {
    for (const v of s.items) {
      c.all++;
      if (isNew(v.url)) c.new++;
      const b = scoreBucket(v.score);
      if (b !== "none") c[b]++;
    }
  }
  return c;
}

