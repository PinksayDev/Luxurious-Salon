import { deleteGalleryImage, updateGalleryImage, updateGallerySchema } from "@/lib/server/gallery";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/gallery/:id — edit details or visibility. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const input = updateGallerySchema.parse(await readJson(request));
    return ok(await updateGalleryImage(id, input));
  });
}

/** DELETE /api/admin/gallery/:id — salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    return ok(await deleteGalleryImage(parseId((await params).id)));
  });
}
