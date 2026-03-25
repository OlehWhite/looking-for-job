const KEY = "seenUrls";

export function loadSeenUrls(): Set<string> {
  if (typeof window === "undefined") return new Set<string>();
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    return new Set<string>();
  }
}

export function persistSeenUrls(seen: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...seen]));
  } catch {}
}

