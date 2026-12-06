import "server-only";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import type { Locale } from "@/i18n/config";
import { supabaseServer } from "@/lib/supabase/server";

// Who is looking, for the pages under /dev/app (the screens on real data, test project only).
// Dev only until the dev has reviewed sign-in (docs/roadmap.md, Environments).

export async function viewer() {
  if (process.env.NODE_ENV === "production") notFound();
  await connection();
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured (see .env.example).");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, role: null } as const;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, user, role: (profile?.role ?? null) as "venue" | "artist" | null } as const;
}

/** Signed in with a role, or sent to the sign-up (which picks up where they left off). */
export async function signedIn(lang: Locale) {
  const me = await viewer();
  if (!me.user || !me.role) redirect(`/dev/sign-up/${lang}`);
  return { supabase: me.supabase, user: me.user, role: me.role };
}

/** The real pages, for links between them. */
export const appHrefs = (lang: Locale) => ({
  profile: `/dev/app/${lang}/profile`,
  myProfile: `/dev/app/${lang}/profile/view`,
  venue: (id: string) => `/dev/app/${lang}/venues/${id}`,
  artist: (id: string) => `/dev/app/${lang}/artists/${id}`,
  signUp: `/dev/sign-up/${lang}`,
});
