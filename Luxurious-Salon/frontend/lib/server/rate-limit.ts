import { createHash } from "node:crypto";
import { db } from "./db";
import { HttpError } from "./http";

// Limits how often one visitor can call a route (booking requests, login attempts…) and counts failed logins.
// Counters are kept in the database, so every server on Vercel shares them — an attacker can't get extra
// tries by landing on a different server. Keys are stored as SHA-256 fingerprints (no IPs or emails saved).
// If the database can't be reached, a per-server memory counter is used instead, so limits still apply.

export const MINUTE = 60 * 1000;

const fingerprint = (key: string) => createHash("sha256").update(`rl:${key}`).digest("hex");

/** Adds one hit to `key` and returns the number of hits in the current window. */
export async function hit(key: string, windowMs: number): Promise<number> {
  const id = fingerprint(key);
  try {
    const rows = await db().$queryRaw<{ count: number }[]>`
      INSERT INTO "rate_limits" ("key", "count", "windowStart") VALUES (${id}, 1, NOW())
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "rate_limits"."windowStart" < NOW() - (${windowMs}::int * INTERVAL '1 millisecond') THEN 1 ELSE "rate_limits"."count" + 1 END,
        "windowStart" = CASE WHEN "rate_limits"."windowStart" < NOW() - (${windowMs}::int * INTERVAL '1 millisecond') THEN NOW() ELSE "rate_limits"."windowStart" END
      RETURNING "count"`;
    maybeCleanUp();
    return Number(rows[0]?.count ?? 1);
  } catch {
    return memoryHit(id, windowMs);
  }
}

/** Hits in the current window, without adding one. */
export async function currentCount(key: string, windowMs: number): Promise<number> {
  const id = fingerprint(key);
  try {
    const rows = await db().$queryRaw<{ count: number }[]>`
      SELECT "count" FROM "rate_limits"
      WHERE "key" = ${id} AND "windowStart" >= NOW() - (${windowMs}::int * INTERVAL '1 millisecond')`;
    return Number(rows[0]?.count ?? 0);
  } catch {
    return memoryCount(id, windowMs);
  }
}

/** Clears a counter (e.g. failed logins after a successful login). */
export async function resetCount(key: string): Promise<void> {
  const id = fingerprint(key);
  memory.delete(id);
  try {
    await db().rateLimit.deleteMany({ where: { key: id } });
  } catch {
    // Nothing to do — the counter expires on its own.
  }
}

/** Throws a 429 error if this visitor has used up `limit` requests in the last `windowMs`. */
export async function enforceRateLimit(key: string, limit: number, windowMs: number): Promise<void> {
  if ((await hit(key, windowMs)) > limit) {
    throw new HttpError(429, "Too many requests. Please wait a few minutes and try again.");
  }
}

/** Now and then, delete counters older than a day so the table stays small. */
function maybeCleanUp() {
  if (Math.random() > 0.02) return;
  db()
    .rateLimit.deleteMany({ where: { windowStart: { lt: new Date(Date.now() - 24 * 60 * MINUTE) } } })
    .catch(() => {});
}

// ---------- Fallback when the database is unavailable ----------

const memory = new Map<string, { count: number; start: number }>();

function memoryHit(id: string, windowMs: number): number {
  const now = Date.now();
  const entry = memory.get(id);
  if (!entry || now - entry.start > windowMs) {
    if (memory.size > 10_000) memory.clear(); // memory safety
    memory.set(id, { count: 1, start: now });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

function memoryCount(id: string, windowMs: number): number {
  const entry = memory.get(id);
  return entry && Date.now() - entry.start <= windowMs ? entry.count : 0;
}
