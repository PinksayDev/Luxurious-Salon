import { csrfTokenFor, login, loginSchema, sessionCookieOptions } from "@/lib/server/auth";
import { SESSION_COOKIE } from "@/lib/server/constants";
import { clientIp, handle, ok, readJson } from "@/lib/server/http";
import { enforceRateLimit, MINUTE } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** POST /api/auth/login — sets the secure login cookie. Max 10 attempts per 15 minutes per visitor. */
export function POST(request: Request) {
  return handle(async () => {
    const ip = clientIp(request);
    await enforceRateLimit(`login:${ip}`, 10, 15 * MINUTE);
    const body = loginSchema.parse(await readJson(request));

    const { token, expiresAt, context } = await login(body.email, body.password, {
      ipAddress: ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
      rememberMe: body.rememberMe,
    });

    const response = ok({ admin: context.admin, csrfToken: csrfTokenFor(context.sessionId) });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return response;
  });
}
