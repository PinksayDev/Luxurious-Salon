import { statusSchema, updateAppointmentStatus } from "@/lib/server/appointments";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/appointments/:id/status — confirm, complete, cancel or reopen. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const body = statusSchema.parse(await readJson(request));
    return ok(await updateAppointmentStatus(id, body.status, body.adminNote));
  });
}
