import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, frenchRewrites } from "@/i18n/config";

// French pages live at the root, English under /en (see src/i18n/config.ts).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // English: served as is.
  if (pathname === "/en" || pathname.startsWith("/en/")) return;

  // Nobody should land on the internal /fr prefix: send them to the clean French URL.
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    const page = pathname.slice(3) || "/";
    const publicPath =
      Object.entries(frenchRewrites).find(([, internal]) => internal === `/fr${page === "/" ? "" : page}`)?.[0] ?? "/";
    return NextResponse.redirect(new URL(publicPath + request.nextUrl.search, request.url), 308);
  }

  // First visit to the home page with an English browser: offer English.
  // Once someone picks a language with the FR/EN switch, the cookie wins.
  if (pathname === "/" && !request.cookies.has(LOCALE_COOKIE) && prefersEnglish(request)) {
    return NextResponse.redirect(new URL("/en" + request.nextUrl.search, request.url));
  }

  const internal = frenchRewrites[pathname];
  if (internal) {
    const url = request.nextUrl.clone();
    url.pathname = internal;
    return NextResponse.rewrite(url);
  }
}

function prefersEnglish(request: NextRequest) {
  const header = request.headers.get("accept-language") ?? "";
  const first = header.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("en");
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, icons).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
