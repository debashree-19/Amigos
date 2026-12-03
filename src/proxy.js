import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Fast, cookie-only check that sends visitors to the right place before the page
// renders. It is NOT the security boundary: pages and actions still call
// requireUser()/requireAdmin(), which check the database.
export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user;

  if (!user) {
    const login = new URL("/login", req.nextUrl.origin);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }
  if (pathname.startsWith("/admin") && user.role !== "admin") {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
