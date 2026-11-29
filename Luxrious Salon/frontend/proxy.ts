import { NextResponse, type NextRequest } from "next/server";

// Runs before every /admin page loads (Next.js "Proxy", formerly Middleware).
// A quick first check only: no login cookie → go to the login page. The real check —
// is the login valid and not expired? — is done by the backend on every admin request.

const SESSION_COOKIE = "ll_session";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin/login" || pathname === "/admin/setup") return NextResponse.next();

  if (!request.cookies.has(SESSION_COOKIE)) {
    const login = new URL("/admin/login", request.url);
    if (pathname !== "/admin" && pathname !== "/admin/") login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
