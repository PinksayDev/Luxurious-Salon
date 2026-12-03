import { setupInitialAdmin, setupSchema } from "@/lib/server/auth";
import { clientIp, handle, ok, readJson } from "@/lib/server/http";
import { enforceRateLimit, MINUTE } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** POST /api/auth/setup — creates the first and only public administrator. */
export function POST(request: Request) {
  return handle(async () => {
    await enforceRateLimit(`setup:${clientIp(request)}`, 5, 15 * MINUTE);
    const input = setupSchema.parse(await readJson(request));
    return ok(await setupInitialAdmin(input), 201);
  });
}
