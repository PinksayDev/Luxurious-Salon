import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";
import { getReviewSettings, reviewSettingsSchema, updateReviewSettings } from "@/lib/server/site-reviews";

export const dynamic = "force-dynamic";

/** GET /api/admin/reviews/settings — Google rating, total and links shown above the reviews. */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await getReviewSettings());
  });
}

/** PATCH /api/admin/reviews/settings */
export function PATCH(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const input = reviewSettingsSchema.parse(await readJson(request));
    const saved = await updateReviewSettings(input);
    refreshPublicPages();
    return ok(saved);
  });
}
