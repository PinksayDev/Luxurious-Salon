import { HttpError } from "./http";

// Limits how often one visitor can call a route, e.g. booking requests or login attempts.
// Kept in memory, per server instance. On Vercel a visitor could reach several instances, so this is a
// speed bump rather than a hard limit. For a hard limit, add a shared store (e.g. Upstash Redis).

const hits = new Map<string, number[]>();

/** Throws a 429 error if this visitor has used up `limit` requests in the last `windowMs`. */
export function enforceRateLimit(key: string, limit: number, windowMs: number): void {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    throw new HttpError(429, "Too many requests. Please wait a few minutes and try again.");
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear(); // memory safety
}

export const MINUTE = 60 * 1000;
