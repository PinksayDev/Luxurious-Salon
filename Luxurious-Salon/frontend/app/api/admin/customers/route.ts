import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, readJson } from "@/lib/server/http";
import { createCustomer, createCustomerSchema, listCustomers, listCustomersSchema } from "@/lib/server/customers";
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

/** POST /api/admin/customers — add a guest. */
export function POST(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const input = createCustomerSchema.parse(await readJson(request));
    return ok(await createCustomer(input), 201);
  });
}
