import { deleteCustomer, getCustomer, updateCustomer, updateCustomerSchema } from "@/lib/server/customers";
import { requireAdmin } from "@/lib/server/auth";
import { handle, ok, parseId, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** GET /api/admin/customers/:id — contact details and full appointment history. */
export function GET(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    return ok(await getCustomer(parseId((await params).id)));
  });
}

/** PATCH /api/admin/customers/:id — change name, phone, email or notes. */
export function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request);
    const id = parseId((await params).id);
    const input = updateCustomerSchema.parse(await readJson(request));
    return ok(await updateCustomer(id, input));
  });
}

/** DELETE /api/admin/customers/:id — deletes the guest and their appointments. Salon owner only. */
export function DELETE(request: Request, { params }: Params) {
  return handle(async () => {
    await requireAdmin(request, ["OWNER"]);
    return ok(await deleteCustomer(parseId((await params).id)));
  });
}
