import { ok } from "@/lib/server/http";

// GET /api/health — a simple "is the site running?" check.
export function GET() {
  return ok({ status: "ok" });
}
