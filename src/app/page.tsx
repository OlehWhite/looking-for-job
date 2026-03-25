"use client";

import { useEffect, useMemo, useState } from "react";
import { FiltersBar } from "@/components/FiltersBar";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { SourcesBar } from "@/components/SourcesBar";
import { Toolbar } from "@/components/Toolbar";
import { VacancySection } from "@/components/VacancySection";
import type { FilterKey, Section, SortKey } from "@/lib/types";
import { APP } from "@/lib/appConfig";
import { loadSeenUrls, persistSeenUrls } from "@/lib/seenUrls";
import { countersFor, filterAndSortSections } from "@/lib/vacancyUtils";

export default function HomePage() {
  const [data, setData] = useState<Section[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string>("—");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("default");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<string>("All sources");

  const seen = useMemo(() => {
    return loadSeenUrls();
  }, []);

  function isNew(url: string) {
    return !seen.has(url);
  }

  function markSeen(url: string) {
    seen.add(url);
    persistSeenUrls(seen);
  }

  async function load() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/vacancies", { cache: "no-store" });
      if (!r.ok) throw new Error(`Failed to load vacancies: ${r.status}`);
      const json = (await r.json()) as Section[];
      setData(json);
      setUpdatedAt(new Date().toLocaleTimeString("uk-UA"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load vacancies");
    } finally {
      setLoading(false);
    }
  }

  async function refresh() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/refresh", { method: "POST" });
      if (!r.ok) throw new Error(`Refresh failed: ${r.status}`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Refresh failed");
    } finally {
      setLoading(false);
    }
  }

  async function analyzeMissing() {
    if (loading) return;
    if (source === "All sources") return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/analyze-missing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, limit: 3 }),
      });
      if (!r.ok) throw new Error(`Analyze failed: ${r.status}`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analyze failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 30_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return filterAndSortSections({ data, filter, sort, query, isNew, source });
  }, [data, filter, sort, query, source, seen]);

  const sources = useMemo(() => {
    const configured = Object.keys(APP.sources);
    const fromData = data.map((s) => s.name);
    const merged = Array.from(new Set([...configured, ...fromData]));
    return ["All sources", ...merged];
  }, [data]);

  const counters = useMemo(() => {
    return countersFor(data, isNew);
  }, [data, seen]);

  return (
    <main className="mx-auto max-w-3xl px-3 pb-20 pt-4">
      <div className="text-center">
        <h1 className="text-lg font-semibold">Вакансії</h1>
        <div className="mt-1 text-xs text-zinc-400">
          Всього: {counters.all} · Оновлено: <span suppressHydrationWarning>{updatedAt}</span>
        </div>
        {error ? <div className="mt-1 text-xs text-rose-300">{error}</div> : null}
      </div>

      <FiltersBar filter={filter} onChange={setFilter} counters={counters} />

      <SourcesBar sources={sources} active={source} onChange={setSource} />

      <Toolbar
        sort={sort}
        onSortChange={setSort}
        query={query}
        onQueryChange={setQuery}
        loading={loading}
        onRefresh={() => void refresh()}
        canAnalyze={source !== "All sources"}
        onAnalyzeMissing={() => void analyzeMissing()}
      />

      <div className="mt-5 space-y-4">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-zinc-500">Нічого не знайдено</div>
        ) : (
          filtered.map((section) => (
            <VacancySection key={section.name} section={section} isNew={isNew} onSeen={markSeen} />
          ))
        )}
      </div>

      <LoadingOverlay show={loading} />
    </main>
  );
}

