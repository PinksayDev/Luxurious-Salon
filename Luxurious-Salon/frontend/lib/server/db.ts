import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { HttpError } from "./http";
import { settings } from "./env";

// One database connection pool per server instance. Kept on globalThis so development hot-reloads
// don't open a new pool every time a file changes.
const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

/** The database client. Nothing connects until the first query. */
export function db(): PrismaClient {
  if (!globalForDb.prisma) {
    const { databaseUrl, databasePoolMax } = settings();
    if (!databaseUrl) throw new HttpError(503, "The service is temporarily unavailable. Please try again shortly.");
    globalForDb.prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: databaseUrl, max: databasePoolMax }),
    });
  }
  return globalForDb.prisma;
}
