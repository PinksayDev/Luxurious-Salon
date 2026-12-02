import { logoutEverywhere, requireAdmin, sessionCookieOptions } from "@/lib/server/auth";
import { SESSION_COOKIE } from "@/lib/server/constants";
import { handle, ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** POST /api/auth/logout-all — ends every login for this admin, on all devices. */
export function POST(request: Request) {
  return handle(async () => {
    const auth = await requireAdmin(request);
    await logoutEverywhere(auth.admin.id);
    const response = ok({ loggedOut: true });
    response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), expires: new Date(0) });
    return response;
  });
}
