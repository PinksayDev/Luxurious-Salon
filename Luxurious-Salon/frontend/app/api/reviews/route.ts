import { handle, ok } from "@/lib/server/http";
import { getGoogleReviews } from "@/lib/server/reviews";

export const dynamic = "force-dynamic";

/** GET /api/reviews — the salon's public Google reviews for the website (no login). */
export function GET() {
  return handle(async () => ok(await getGoogleReviews()));
}
