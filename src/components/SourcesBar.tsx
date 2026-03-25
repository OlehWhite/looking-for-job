export function SourcesBar({
  sources,
  active,
  onChange,
}: {
  sources: string[];
  active: string;
  onChange: (s: string) => void;
}) {
  return (
    <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
      {sources.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={[
            "shrink-0 rounded-full border px-3 py-1 text-[11px] transition",
            active === s ? "border-indigo-500 bg-indigo-500 text-white" : "border-zinc-800 bg-zinc-900 text-zinc-400",
          ].join(" ")}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

