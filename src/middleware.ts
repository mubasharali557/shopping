import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "ss_admin_session";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // /api/* is proxied to the backend (next.config.mjs). Pass the visitor's IP along so the
  // backend's rate limits apply per visitor rather than to the whole site.
  if (pathname.startsWith("/api/")) {
    const ip = request.ip ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip");
    if (!ip) return NextResponse.next();
    const headers = new Headers(request.headers);
    headers.set("x-forwarded-for", ip);
    return NextResponse.next({ request: { headers } });
  }

  // Admin pages: send visitors without a session to the login page. The backend checks the
  // session itself (signature + database) on every admin request.
  if (request.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();
  const url = new URL("/admin-login", request.url);
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/:path*"],
};
