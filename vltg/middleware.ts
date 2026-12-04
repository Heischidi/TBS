import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextRequest, NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

function isAdminRole(role: unknown): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

// NextAuth's auth() middleware wrapper can rewrite req.url/req.nextUrl from NEXTAUTH_URL;
// prefer the incoming request Host headers so redirects always stay on the current origin.
function getRequestOrigin(req: NextRequest): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) {
    const rawProto =
      req.headers.get("x-forwarded-proto") ||
      (req.nextUrl.protocol ? req.nextUrl.protocol.replace(":", "") : "https");
    const proto = rawProto.split(",")[0].trim() || "https";
    return `${proto}://${host.split(",")[0].trim()}`;
  }
  return req.nextUrl.origin;
}

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const origin = getRequestOrigin(req);
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginPage = pathname === "/admin/login";
  const isProfilePage = pathname === "/profile";
  const role = req.auth?.user?.role;

  // 1. Admin route protection
  if (isAdminRoute && !isLoginPage) {
    if (!req.auth) {
      return NextResponse.redirect(new URL("/admin/login", origin));
    }
    if (!isAdminRole(role)) {
      return NextResponse.redirect(new URL("/admin/login?error=unauthorized", origin));
    }
  }

  // 2. Admin login page redirect (only redirect when already signed in as admin)
  if (isLoginPage && req.auth && isAdminRole(role)) {
    return NextResponse.redirect(new URL("/admin/dashboard", origin));
  }

  // 3. Customer profile route protection
  if (isProfilePage && !req.auth) {
    return NextResponse.redirect(new URL("/login", origin));
  }
});

export const config = {
  matcher: ["/admin", "/admin/:path*", "/profile"],
};
