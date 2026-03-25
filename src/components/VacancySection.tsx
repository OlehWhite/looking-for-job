import type { Section } from "@/lib/types";
import { VacancyCard } from "@/components/VacancyCard";

export function VacancySection({
  section,
  isNew,
  onSeen,
}: {
  section: Section;
  isNew: (url: string) => boolean;
  onSeen: (url: string) => void;
}) {
  return (
    <section>
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2 text-sm font-semibold text-indigo-400">
        <div>{section.name}</div>
        <div className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">{section.items.length}</div>
      </div>

      <div className="mt-2 space-y-2">
        {section.items.map((v) => (
          <VacancyCard key={v.url} vacancy={v} isNew={isNew} onSeen={onSeen} />
        ))}
      </div>
    </section>
  );
}

