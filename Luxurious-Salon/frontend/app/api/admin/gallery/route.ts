import { requireAdmin } from "@/lib/server/auth";
import { createGalleryImage, createGallerySchema, listAllGallery } from "@/lib/server/gallery";
import { handle, ok, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/admin/gallery — all photos, including hidden ones. */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await listAllGallery());
  });
}

/**
 * POST /api/admin/gallery — saves a photo the browser already uploaded to Cloudinary.
 * Body: { publicId, title, altText, description?, isVisible?, sortOrder? }
 */
export function POST(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const input = createGallerySchema.parse(await readJson(request));
    return ok(await createGalleryImage(input), 201);
  });
}
