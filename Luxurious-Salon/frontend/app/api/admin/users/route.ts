import { createAdmin, createAdminSchema, listAdmins } from "@/lib/server/admins";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/admin/users — every admin panel login. Owner only. */
export function GET(request: Request) {
  return handle(async () => {
    const me = await requireAdmin(request, ["OWNER"]);
    return ok(await listAdmins(me));
  });
}

/** POST /api/admin/users — add a login. Owner only. */
export function POST(request: Request) {
  return handle(async () => {
    const me = await requireAdmin(request, ["OWNER"]);
    const input = createAdminSchema.parse(await readJson(request));
    return ok(await createAdmin(me, input), 201);
  });
}
