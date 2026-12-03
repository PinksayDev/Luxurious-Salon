import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";
import { deleteReview, updateReview, updateReviewSchema } from "@/lib/server/site-reviews";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/reviews/:id — edit, show/hide or reorder a review. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const input = updateReviewSchema.parse(await readJson(request));
    const review = await updateReview(parseId((await params).id), input);
    refreshPublicPages();
    return ok(review);
  });
}

/** DELETE /api/admin/reviews/:id — salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    const result = await deleteReview(parseId((await params).id));
    refreshPublicPages();
    return ok(result);
  });
}
