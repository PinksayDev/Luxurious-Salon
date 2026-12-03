import { isInitialSetupAvailable } from "@/lib/server/auth";
import { clientIp, handle, ok } from "@/lib/server/http";
import { enforceRateLimit, MINUTE } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** GET /api/auth/setup-status — reports whether the one-time first-admin setup is still open. */
export function GET(request: Request) {
  return handle(async () => {
    await enforceRateLimit(`setup-status:${clientIp(request)}`, 30, MINUTE);
    return ok({ available: await isInitialSetupAvailable() });
  });
}
