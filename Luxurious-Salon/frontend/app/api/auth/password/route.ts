import { changePassword, changePasswordSchema, requireAdmin } from "@/lib/server/auth";
import { clientIp, handle, ok, readJson } from "@/lib/server/http";
import { enforceRateLimit, MINUTE } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** PATCH /api/auth/password — change password (signs out other devices). */
export function PATCH(request: Request) {
  return handle(async () => {
    const auth = await requireAdmin(request);
    await enforceRateLimit(`password:${clientIp(request)}`, 5, 15 * MINUTE);
    const body = changePasswordSchema.parse(await readJson(request));
    await changePassword(auth, body.currentPassword, body.newPassword);
    return ok({ passwordChanged: true });
  });
}
