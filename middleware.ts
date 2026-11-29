import { NextResponse, type NextRequest } from "next/server";

/**
 * Cheap edge guard for /admin: bounce anything without an admin cookie straight
 * to the login page. Real authorisation (session validity, idle timeout, role)
 * always happens again server-side in every admin page and action.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has("dd_admin");

  if (pathname.startsWith("/admin/login") || pathname.startsWith("/admin/setup")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin") && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
