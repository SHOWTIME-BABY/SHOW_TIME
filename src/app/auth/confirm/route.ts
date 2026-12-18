import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

// Where the sign-in email and Google send people back. Two shapes:
// - ?code=…: Supabase's default email link and Google (the code is swapped for a session; it only
//   works in the browser that asked for the link).
// - ?token_hash=…&type=…: an email template pointing here directly (works in any browser).
// Then on to ?next= (a path on this site), or back to sign-up with ?error= if the link is stale.
// Not in production until the dev has reviewed sign-in (see docs/roadmap.md, Environments).
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") return new NextResponse("Not found", { status: 404 });
  const { searchParams, origin } = request.nextUrl;
  const raw = searchParams.get("next") ?? "/dev/sign-up/fr";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dev/sign-up/fr";

  // Built with URL so an error is added correctly even when `next` has its own ?query. The path
  // always goes after this site's origin, so the redirect can't leave the site.
  const back = (error?: string) => {
    const url = new URL(next, origin);
    if (url.origin !== origin) return new URL("/dev/sign-up/fr", origin);
    if (error) url.searchParams.set("error", error);
    return url;
  };

  const supabase = await supabaseServer();
  if (!supabase) return NextResponse.redirect(back("config"));

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("missing code") };

  if (error) console.error("[auth/confirm]", error.message);
  return NextResponse.redirect(back(error ? "link" : undefined));
}
