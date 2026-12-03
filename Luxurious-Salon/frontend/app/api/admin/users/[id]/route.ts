import { deleteAdmin, updateAdmin, updateAdminSchema } from "@/lib/server/admins";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/users/:id — change name, email, role, on/off, or set a new password. Owner only. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    const me = await requireAdmin(request, ["OWNER"]);
    const input = updateAdminSchema.parse(await readJson(request));
    return ok(await updateAdmin(me, parseId((await params).id), input));
  });
}

/** DELETE /api/admin/users/:id — remove a login. Owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    const me = await requireAdmin(request, ["OWNER"]);
    return ok(await deleteAdmin(me, parseId((await params).id)));
  });
}
