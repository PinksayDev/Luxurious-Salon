import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";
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
    return ok(await updateService(id, input));
  });
}

/** DELETE /api/admin/services/:id — salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    return ok(await deleteService(parseId((await params).id)));
  });
}
