import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";
import { createReview, listAllReviews, reviewSchema } from "@/lib/server/site-reviews";

export const dynamic = "force-dynamic";

/** GET /api/admin/reviews — all reviews, including hidden ones. */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await listAllReviews());
  });
}

/** POST /api/admin/reviews — add a Google review. */
export function POST(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const input = reviewSchema.parse(await readJson(request));
    const review = await createReview(input);
    refreshPublicPages();
    return ok(review, 201);
  });
}
