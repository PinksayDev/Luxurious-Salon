import { adminUpdateAppointmentSchema, deleteAppointment, getAppointment, updateAppointmentDetails } from "@/lib/server/appointments";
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

/** PATCH /api/admin/appointments/:id — change service, date, time, guest message or private note. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const input = adminUpdateAppointmentSchema.parse(await readJson(request));
    return ok(await updateAppointmentDetails(id, input));
  });
}

/** DELETE /api/admin/appointments/:id — salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    return ok(await deleteAppointment(parseId((await params).id)));
  });
}
