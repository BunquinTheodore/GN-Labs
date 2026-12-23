const MINUTE = 60 * 1000;
const MAX_KEYS = 5000;
const seen = new Map<string, number[]>();

/**
 * Adds a visit to a visitor's list of visit times, or returns null when they
 * are over 5 in 10 minutes or 30 in a day.
 */
export function addHit(hits: number[], now: number): number[] | null {
  const day = hits.filter((t) => now - t < 24 * 60 * MINUTE);
  const recent = day.filter((t) => now - t < 10 * MINUTE);
  return recent.length >= 5 || day.length >= 30 ? null : [...day, now];
}

/**
 * First check, in this server's memory, so repeat requests stop before they
 * reach the database. lib/submissions.ts keeps the count all servers share.
 */
export function allowRequest(key: string, now = Date.now()): boolean {
  const hits = addHit(seen.get(key) ?? [], now);
  if (!hits) return false;
  // Re-inserting keeps the Map in least-recently-counted order for eviction.
  seen.delete(key);
  seen.set(key, hits);
  if (seen.size > MAX_KEYS) seen.delete(seen.keys().next().value!);
  return true;
}
