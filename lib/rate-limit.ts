const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const hits = new Map<string, number[]>();

// shortcut: in-memory, so the count is per server instance; move to Vercel Firewall or a shared store if abuse appears.
export function allowRequest(key: string, now = Date.now()): boolean {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) return false;
  hits.set(key, [...recent, now]);
  return true;
}
