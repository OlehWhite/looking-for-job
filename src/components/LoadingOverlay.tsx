export function LoadingOverlay({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 px-6 py-5 text-center">
        <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500" />
        <div className="text-sm font-semibold">Оновлюю вакансії…</div>
        <div className="mt-1 text-xs text-zinc-400">Зачекайте кілька секунд</div>
      </div>
    </div>
  );
}

