import { deleteGalleryImage, updateGalleryImage, updateGallerySchema } from "@/lib/server/gallery";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/gallery/:id — edit details or visibility. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const input = updateGallerySchema.parse(await readJson(request));
    const image = await updateGalleryImage(id, input);
    refreshPublicPages();
    return ok(image);
  });
}

/** DELETE /api/admin/gallery/:id — salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    const result = await deleteGalleryImage(parseId((await params).id));
    refreshPublicPages();
    return ok(result);
  });
}
