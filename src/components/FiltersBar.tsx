import type { FilterKey } from "@/lib/types";

export function FiltersBar({
  filter,
  onChange,
  counters,
}: {
  filter: FilterKey;
  onChange: (k: FilterKey) => void;
  counters: { all: number; new: number; hot: number; ok: number; skip: number };
}) {
  return (
    <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
      {(
        [
          ["all", `Всі ${counters.all}`],
          ["new", `New ${counters.new}`],
          ["hot", `Hot ${counters.hot}`],
          ["ok", `OK ${counters.ok}`],
          ["skip", `Skip ${counters.skip}`],
        ] as const
      ).map(([k, label]) => (
        <button
          key={k}
          onClick={() => onChange(k)}
          className={[
            "shrink-0 rounded-full border px-3 py-1 text-[11px] transition",
            filter === k ? "border-indigo-500 bg-indigo-500 text-white" : "border-zinc-800 bg-zinc-900 text-zinc-400",
          ].join(" ")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

