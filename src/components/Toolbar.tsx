import type { SortKey } from "@/lib/types";

export function Toolbar({
  sort,
  onSortChange,
  query,
  onQueryChange,
  loading,
  onRefresh,
  canAnalyze,
  onAnalyzeMissing,
}: {
  sort: SortKey;
  onSortChange: (k: SortKey) => void;
  query: string;
  onQueryChange: (q: string) => void;
  loading: boolean;
  onRefresh: () => void;
  canAnalyze: boolean;
  onAnalyzeMissing: () => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-zinc-400">Sort:</span>
        {(["default", "score", "date"] as const).map((k) => (
          <button
            key={k}
            onClick={() => onSortChange(k)}
            className={[
              "rounded border px-2 py-1 text-[11px] transition",
              sort === k ? "border-indigo-500 bg-indigo-500 text-white" : "border-zinc-800 bg-zinc-900 text-zinc-400",
            ].join(" ")}
          >
            {k === "default" ? "Default" : k === "score" ? "Score ↓" : "Date ↓"}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          disabled={loading}
          onClick={onRefresh}
          className="h-7 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-xs text-zinc-100 transition hover:border-indigo-500 disabled:opacity-50"
        >
          Оновити
        </button>
        <button
          disabled={loading || !canAnalyze}
          onClick={onAnalyzeMissing}
          className="h-7 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-xs text-zinc-100 transition hover:border-indigo-500 disabled:opacity-50"
          title={canAnalyze ? "Доаналізувати вакансії без AI (порціями)" : "Обери конкретне джерело (не All sources)"}
        >
          Доаналізувати (3)
        </button>
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Пошук…"
          className="h-7 w-44 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-xs text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-indigo-500"
        />
      </div>
    </div>
  );
}

