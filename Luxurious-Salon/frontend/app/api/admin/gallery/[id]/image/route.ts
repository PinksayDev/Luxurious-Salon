import { replaceGalleryImage, replaceImageSchema } from "@/lib/server/gallery";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";

export const dynamic = "force-dynamic";

/** POST /api/admin/gallery/:id/image — replaces the photo file. Body: { publicId }. */
export function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const body = replaceImageSchema.parse(await readJson(request));
    const image = await replaceGalleryImage(id, body.publicId);
    refreshPublicPages();
    return ok(image);
  });
}
