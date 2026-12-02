import { csrfTokenFor, requireAdmin } from "@/lib/server/auth";
import { handle, ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/auth/me — who is logged in (the admin panel calls this on every page load). */
export function GET(request: Request) {
  return handle(async () => {
    const auth = await requireAdmin(request);
    return ok({ admin: auth.admin, csrfToken: csrfTokenFor(auth.sessionId) });
  });
}
