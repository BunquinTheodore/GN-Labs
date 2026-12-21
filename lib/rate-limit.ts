const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const MAX_KEYS = 5000;
const hits = new Map<string, number[]>();

// shortcut: in-memory, so the count is per server instance; move to Vercel Firewall or a shared store if abuse appears.
export function allowRequest(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) return false;
  // Re-inserting keeps the Map in least-recently-counted order for eviction.
  hits.delete(key);
  hits.set(key, [...recent, now]);
  if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value!);
  return true;
}
