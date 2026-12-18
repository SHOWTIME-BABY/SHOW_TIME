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
  calendar: `/dev/app/${lang}/calendar`,
  postCall: `/dev/app/${lang}/calendar/post`,
  editCall: (id: string) => `/dev/app/${lang}/calendar/${id}/edit`,
  /** A Call's page for its venue: Overview (the night) and Applicants. */
  callOverview: (id: string) => `/dev/app/${lang}/calendar/${id}`,
  applicants: (id: string) => `/dev/app/${lang}/calendar/${id}/applicants`,
  /** A Call's Messages tab; ?application=<id> opens (or starts) that act's conversation. */
  callMessages: (id: string, applicationId?: string) => `/dev/app/${lang}/calendar/${id}/messages${applicationId ? `?application=${applicationId}` : ""}`,
  /** The venue's Candidatures: the next night with applications waiting. */
  allApplicants: `/dev/app/${lang}/applicants`,
  communication: (id: string) => `/dev/app/${lang}/calendar/${id}/communication`,
  /** The act's applications, and one confirmed gig (by application id). */
  applications: `/dev/app/${lang}/applications`,
  gig: (applicationId: string) => `/dev/app/${lang}/gigs/${applicationId}`,
  /** The act's Messages, and one conversation: an application id, or "group-<application id>" for a night's group chat. */
  inbox: `/dev/app/${lang}/inbox`,
  thread: (id: string) => `/dev/app/${lang}/inbox/${id}`,
  calls: `/dev/app/${lang}/calls`,
  call: (id: string) => `/dev/app/${lang}/calls/${id}`,
  profile: `/dev/app/${lang}/profile`,
  myProfile: `/dev/app/${lang}/profile/view`,
  venue: (id: string) => `/dev/app/${lang}/venues/${id}`,
  artist: (id: string) => `/dev/app/${lang}/artists/${id}`,
  signUp: `/dev/sign-up/${lang}`,
});

/** The venue app's frame on real pages: Calendar, Candidatures and Venue are real; Messages (every Call) and Settings still open the sample screens. */
export const venueShellHrefs = (lang: Locale) => ({
  calendar: appHrefs(lang).calendar,
  applicants: appHrefs(lang).allApplicants,
  inbox: `/dev/messages/${lang}`,
  profile: appHrefs(lang).profile,
  settings: `/dev/settings/${lang}`,
});
