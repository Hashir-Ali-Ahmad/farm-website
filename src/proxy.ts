import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /admin and /profile routes
  const protectedRoutes = ["/admin", "/profile"];
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    // Look for NextAuth session cookie
    // Note: In development it's next-auth.session-token, in production it's usually __Secure-next-auth.session-token
    const token =
      request.cookies.get("next-auth.session-token") ||
      request.cookies.get("__Secure-next-auth.session-token");

    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

// Config matcher to only run on relevant paths for performance
export const config = {
  matcher: ["/admin/:path*", "/profile/:path*"],
};
