import { handle, ok } from "@/lib/server/http";
import { listVisibleGallery } from "@/lib/server/gallery";

export const dynamic = "force-dynamic";

/** GET /api/gallery — visible photos for the public website (no login). */
export function GET() {
  return handle(async () => ok(await listVisibleGallery()));
}
