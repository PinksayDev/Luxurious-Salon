import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, readJson } from "@/lib/server/http";
import { refreshPublicPages } from "@/lib/server/public-cache";
import { createService, createServiceSchema, listAllServices } from "@/lib/server/services";

export const dynamic = "force-dynamic";

/** GET /api/admin/services — all services, including hidden ones, with prices. */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await listAllServices());
  });
}

/** POST /api/admin/services — add a service. */
export function POST(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const input = createServiceSchema.parse(await readJson(request));
    const service = await createService(input);
    refreshPublicPages();
    return ok(service, 201);
  });
}
