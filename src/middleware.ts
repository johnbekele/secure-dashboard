import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret-change-me");

const publicPaths = ["/", "/login", "/register", "/forgot-password", "/reset-password", "/verify-email"];
const adminPaths = ["/dashboard/admin"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow API routes and static files
  if (pathname.startsWith("/api") || pathname.startsWith("/_next") || pathname.startsWith("/favicon")) {
    return NextResponse.next();
  }

  const token = req.cookies.get("session_token")?.value;

  // Public pages - redirect to dashboard if already logged in
  if (publicPaths.some((p) => pathname === p)) {
    if (token) {
      try {
        await jwtVerify(token, secret);
        if (pathname !== "/") {
          return NextResponse.redirect(new URL("/dashboard", req.url));
        }
      } catch {
        // Invalid token, let them access public page
      }
    }
    return NextResponse.next();
  }

  // Protected pages - require auth
  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    try {
      const { payload } = await jwtVerify(token, secret);

      // Admin route protection
      if (adminPaths.some((p) => pathname.startsWith(p)) && payload.role !== "admin") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }

      return NextResponse.next();
    } catch {
      const response = NextResponse.redirect(new URL("/login", req.url));
      response.cookies.delete("session_token");
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
