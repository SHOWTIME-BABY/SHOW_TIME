import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, frenchRewrites } from "@/i18n/config";
import { adminAccess } from "@/lib/admin-auth";

// French pages live at the root, English under /en (see src/i18n/config.ts).
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Private admin pages (waitlist numbers): browser password prompt.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminGate(request);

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

// Any username, password = ADMIN_PASSWORD (src/lib/admin-auth.ts). Without it set: open locally,
// closed in production. The admin pages check again themselves.
async function adminGate(request: NextRequest) {
  const access = adminAccess(request.headers.get("authorization"));
  if (access === "open" || access === "allowed") return;
  if (access === "closed") return new NextResponse("Not found", { status: 404 });
  // A wrong password waits before the answer, so guessing one is slow. (No shared store here for
  // a real counter: the password itself must be long and random, see .env.example.)
  if (request.headers.has("authorization")) await new Promise((r) => setTimeout(r, 2000));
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
  // Skip Next internals, API routes and files with an extension (images, icons), except under
  // /admin: every admin path goes through the password check, dots and all.
  matcher: ["/((?!_next|api|.*\\..*).*)", "/admin/:path*"],
};
