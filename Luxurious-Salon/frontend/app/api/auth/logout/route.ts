import { logout, requireAdmin, sessionCookieOptions } from "@/lib/server/auth";
import { SESSION_COOKIE } from "@/lib/server/constants";
import { handle, ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** POST /api/auth/logout — ends this login. */
export function POST(request: Request) {
  return handle(async () => {
    const auth = await requireAdmin(request);
    await logout(auth.sessionId);
    const response = ok({ loggedOut: true });
    response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), expires: new Date(0) });
    return response;
  });
}
