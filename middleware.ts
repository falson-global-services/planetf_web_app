import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const GIFT_PAGES = process.env.GIFT_PAGES_URL || "https://planetf.com.ng";
// /r, /r/CODE, /g/CODE, and the redeem page's own requests
const GIFT_PATH = /^\/(r|[rg]\/[A-Za-z0-9-]+|redeem(\/(lookup|options|meter))?)$/;
// Its pictures: card drawings, company logos and senders' photos
const GIFT_PICTURE = /^\/(img\/(mcd_logo\.png|(gifts|discos)\/[a-z0-9]+\.(svg|png|webp))|gift-vouchers\/photo\/[A-Za-z0-9]+\.(jpg|png|webp))$/;

/**
 * Shows the backend's redeem page under this website's address. Recipients have no account, so there is no login check.
 *
 * GIFT_PAGES_PROXY_KEY (the same value as on the backend) lets the backend tell visitors apart. Without it, every
 * visitor would share one rate limit there, so until it is set people are sent to the backend's address instead.
 */
const giftPage = (request: NextRequest, isPicture: boolean) => {
  const { pathname, search } = request.nextUrl;
  const target = new URL(pathname + search, GIFT_PAGES);
  const key = process.env.GIFT_PAGES_PROXY_KEY;
  if (!key && !isPicture) return NextResponse.redirect(target);

  const headers = new Headers(request.headers);
  headers.delete("cookie"); // never pass on a customer's login
  headers.delete("authorization");
  headers.delete("x-gift-client-ip");
  if (key && !isPicture) {
    headers.set("X-Gift-Proxy-Key", key);
    // Vercel, which hosts this site, sets x-real-ip itself on every request
    headers.set("X-Gift-Client-IP", request.headers.get("x-real-ip") ?? "");
  }
  return NextResponse.rewrite(target, { request: { headers } });
};

export const middleware = async (request: NextRequest) => {
  try {
    const isPicture = GIFT_PICTURE.test(request.nextUrl.pathname);
    if (isPicture || GIFT_PATH.test(request.nextUrl.pathname)) return giftPage(request, isPicture);
    if (/^\/(img|gift-vouchers\/photo)\//.test(request.nextUrl.pathname)) return NextResponse.next(); // not ours: a normal 404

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
      "/privacy",
      "/developers",
      "/email-verify",
      "/user/documentation",
      "/identity-verify",
      "/2fa-login",
      "/code-verify",
      "/onboarding",
      "/send-gift",
      "/wrap", // the yearly Wrap opened from the mobile app, with a key of its own
      "/email-deals", // confirming from an email, maybe on a phone that is not logged in
    ];

    // /claim/CODE asks people to log in itself, so it can bring them back to the giveaway
    const isPublicPath = publicPaths.includes(pathname) || pathname.startsWith("/claim/");

    if (!token && !isPublicPath) {
      // Not logged in and trying to access a protected route
      if (pathname === "/user/gift-vouchers") {
        // Likely a new visitor: say what they came for, keeping the ad's tags in the address
        return NextResponse.redirect(new URL("/send-gift" + request.nextUrl.search, request.url));
      }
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
  // The first entry skips anything with a dot, so the gift pictures are listed on their own.
  matcher: ["/((?!api|static|.*\\..*|_next).*)", "/img/:path*", "/gift-vouchers/photo/:path*"],
};
