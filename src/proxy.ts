import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SUPPORTED = new Set(["en", "th"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const segment = pathname.split("/").filter(Boolean)[0];
  if (segment && SUPPORTED.has(segment)) {
    return NextResponse.next();
  }

  const acceptLanguage = request.headers.get("accept-language")?.toLowerCase() ?? "en";
  const locale = acceptLanguage.includes("th") ? "th" : "en";

  return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
