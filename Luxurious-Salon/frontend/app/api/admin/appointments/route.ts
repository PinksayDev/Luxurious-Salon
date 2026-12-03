import { adminCreateAppointmentSchema, createAdminAppointment, listAppointments, listAppointmentsSchema } from "@/lib/server/appointments";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, readJson } from "@/lib/server/http";
import { pagination, searchValues } from "@/lib/server/query";

export const dynamic = "force-dynamic";

/** GET /api/admin/appointments?q=&status=&from=&to=&sort=&page=&pageSize= */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const url = new URL(request.url);
    const filters = listAppointmentsSchema.parse(searchValues(url));
    return ok(await listAppointments({ ...filters, ...pagination(url) }));
  });
}

/** POST /api/admin/appointments — add a booking (phone call, walk-in…). */
export function POST(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const input = adminCreateAppointmentSchema.parse(await readJson(request));
    return ok(await createAdminAppointment(input), 201);
  });
}
