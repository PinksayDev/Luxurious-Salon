import { requireAdmin } from "@/lib/server/auth";
import { handle, ok } from "@/lib/server/http";
import { listCustomers, listCustomersSchema } from "@/lib/server/customers";
import { pagination, searchValues } from "@/lib/server/query";

export const dynamic = "force-dynamic";

/** GET /api/admin/customers?q=&page=&pageSize= */
export function GET(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const url = new URL(request.url);
    const filters = listCustomersSchema.parse(searchValues(url));
    return ok(await listCustomers({ ...filters, ...pagination(url) }));
  });
}
