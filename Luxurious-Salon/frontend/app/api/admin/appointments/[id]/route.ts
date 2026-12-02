import { getAppointment, noteSchema, updateAppointmentNote } from "@/lib/server/appointments";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** GET /api/admin/appointments/:id — details including customer contact. */
export function GET(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await getAppointment(parseId((await params).id)));
  });
}

/** PATCH /api/admin/appointments/:id — private note for admins. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const body = noteSchema.parse(await readJson(request));
    return ok(await updateAppointmentNote(id, body.adminNote));
  });
}
