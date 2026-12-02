import { createAppointmentSchema, createBooking } from "@/lib/server/appointments";
import { clientIp, handle, ok, readJson } from "@/lib/server/http";
import { enforceRateLimit, MINUTE } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** POST /api/appointments — the website's booking form (no login). Max 5 requests per 10 minutes per visitor. */
export function POST(request: Request) {
  return handle(async () => {
    enforceRateLimit(`booking:${clientIp(request)}`, 5, 10 * MINUTE);
    const input = createAppointmentSchema.parse(await readJson(request));
    return ok(await createBooking(input), 201);
  });
}
