import { requireAdmin } from "@/lib/server/auth";
import { getDashboard } from "@/lib/server/dashboard";
import { handle, ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/admin/dashboard — summary numbers, recent requests and a weekly chart. */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await getDashboard());
  });
}
