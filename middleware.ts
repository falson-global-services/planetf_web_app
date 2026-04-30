import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const middleware = async (request: NextRequest) => {
  try {
    const token = request.cookies.get("token");
    const pathname = request.nextUrl.pathname;

    const publicPaths = [
      "/",
      "/login",
      "/register",
      "/forgotpassword",
      "/resetpassword",
      "/confirm-reset",
      "/terms",
      "/email-verify",
      "/user/documentation",
      "/identity-verify",
      "/2fa-login",
      "/code-verify",
      "/onboarding",
    ];

    const isPublicPath = publicPaths.includes(pathname);

    if (!token && !isPublicPath) {
      // Not logged in and trying to access a protected route
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (token && pathname === "/login") {
      // Logged in but trying to go to login page
      return NextResponse.redirect(new URL("/user", request.url));
    }

    // Allow everything else
    return NextResponse.next();
  } catch (error: any) {
    console.error("Middleware error:", error.message);
    return NextResponse.next(); // fail-safe
  }
};

export const config = {
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
