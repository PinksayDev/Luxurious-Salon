import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";
import { deleteService, getService, updateService, updateServiceSchema } from "@/lib/server/services";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** GET /api/admin/services/:id */
export function GET(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await getService(parseId((await params).id)));
  });
}

/** PATCH /api/admin/services/:id — change any field. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const input = updateServiceSchema.parse(await readJson(request));
    const service = await updateService(id, input);
    refreshPublicPages();
    return ok(service);
  });
}

/** DELETE /api/admin/services/:id — salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    const result = await deleteService(parseId((await params).id));
    refreshPublicPages();
    return ok(result);
  });
}
