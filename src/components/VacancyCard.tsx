import type { Vacancy } from "@/lib/types";

export function VacancyCard({
  vacancy,
  isNew,
  onSeen,
}: {
  vacancy: Vacancy;
  isNew: (url: string) => boolean;
  onSeen: (url: string) => void;
}) {
  const v = vacancy;

  return (
    <details
      className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900"
      onToggle={(e) => {
        const open = (e.target as HTMLDetailsElement).open;
        if (open && isNew(v.url)) onSeen(v.url);
      }}
    >
      <summary className="flex cursor-pointer list-none items-start gap-3 px-3 py-3">
        <div className="mt-0.5 text-[10px] text-zinc-500 transition group-open:rotate-180">▼</div>
        <div
          className={[
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
            v.score === null
              ? "bg-zinc-800 text-zinc-400"
              : v.score >= 6
                ? "bg-emerald-500/15 text-emerald-400"
                : v.score >= 4
                  ? "bg-amber-500/15 text-amber-400"
                  : "bg-rose-500/15 text-rose-400",
          ].join(" ")}
        >
          {v.score === null ? "?" : `${v.score}`}
        </div>
        <div className="min-w-0 flex-1 pr-2">
          <a
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-sm text-sky-300 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {v.title}
          </a>
          <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-zinc-400">
            {v.type ? <span className="rounded bg-zinc-800 px-2 py-0.5">{v.type}</span> : null}
            {v.remote ? <span className="rounded bg-zinc-800 px-2 py-0.5">{v.remote}</span> : null}
            {v.salary && v.salary !== "Не вказана" ? (
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300">{v.salary}</span>
            ) : null}
            {v.published || v.date ? (
              <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-indigo-300">{v.published || v.date}</span>
            ) : null}
            {v.status === "inactive" ? (
              <span className="rounded bg-rose-500/10 px-2 py-0.5 text-rose-300">inactive</span>
            ) : null}
            {isNew(v.url) ? <span className="rounded bg-sky-500/10 px-2 py-0.5 text-sky-300">new</span> : null}
          </div>
        </div>
      </summary>
      <div className="border-t border-zinc-800 px-4 py-3 text-sm">
        {v.summary ? (
          <>
            <div className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Аналіз</div>
            <div className="mt-1 leading-relaxed text-zinc-100">{v.summary}</div>
          </>
        ) : (
          <div className="text-zinc-500 italic">Аналіз ще не проведено</div>
        )}
      </div>
    </details>
  );
}

