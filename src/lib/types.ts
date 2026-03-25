export type Vacancy = {
  title: string;
  url: string;
  date?: string;
  score: number | null;
  summary?: string;
  type?: string;
  salary?: string;
  remote?: string;
  published?: string;
  status?: string;
};

export type Section = { name: string; items: Vacancy[] };

export type FilterKey = "all" | "new" | "hot" | "ok" | "skip";
export type SortKey = "default" | "score" | "date";

