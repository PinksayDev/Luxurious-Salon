import { handle, ok } from "@/lib/server/http";
import { listActiveServices } from "@/lib/server/services";

export const dynamic = "force-dynamic";

/** GET /api/services — active services for the public website (no login). */
export function GET() {
  return handle(async () => ok(await listActiveServices()));
}
