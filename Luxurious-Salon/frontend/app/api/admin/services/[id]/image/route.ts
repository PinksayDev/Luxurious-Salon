import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";
import { attachServiceImage } from "@/lib/server/services";
import { replaceImageSchema } from "@/lib/server/gallery";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/services/:id/image — attaches a photo the browser already uploaded to Cloudinary.
 * Body: { publicId } (see /api/admin/uploads/signature).
 */
export function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const body = replaceImageSchema.parse(await readJson(request));
    return ok(await attachServiceImage(id, body.publicId));
  });
}
