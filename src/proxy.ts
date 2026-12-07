import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, frenchRewrites } from "@/i18n/config";
import { refreshSession } from "@/lib/supabase/session";

// French pages live at the root, English under /en (see src/i18n/config.ts).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Private admin pages (waitlist numbers): browser password prompt.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminGate(request);

  // Signed-in app pages (the dev sign-up and the screens on real data): keep the Supabase session
  // fresh. Server Components can't save a refreshed session, so without this the session ends
  // about an hour after sign-in (the access token's lifetime).
  if (pathname.startsWith("/dev/sign-up/") || pathname.startsWith("/dev/app/")) return refreshSession(request);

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

// Any username, password = ADMIN_PASSWORD. Without it set: open locally, closed in production.
function adminGate(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV !== "production") return;
    return new NextResponse("Not found", { status: 404 });
  }
  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    if (decoded.slice(decoded.indexOf(":") + 1) === password) return;
  }
  return new NextResponse("Password required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Showtime admin", charset="UTF-8"' },
  });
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
