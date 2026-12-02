import { getCustomer } from "@/lib/server/customers";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/admin/customers/:id — contact details and full appointment history. */
export function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await getCustomer(parseId((await params).id)));
  });
}
