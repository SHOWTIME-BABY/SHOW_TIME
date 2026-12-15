import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { UUID } from "../../../validate";
import { readArtist } from "../../../artist-data";
import { artistSummary, readOneCall, visitorSummary } from "../../../call-data";
import { readMyApplication } from "../../../booking-data";
import { appHrefs, viewer } from "../../../session";
import { artistShellHrefs } from "../../profile/artist-profile-page";
import { CallPageLive } from "./call-page-live";

// One Call as artists see it, on real data in the TEST project. Visitors see it without the pay
// (decision 2 Dec 2026) and are asked to sign up to apply. An act applies from here and withdraws
// while it isn't confirmed (sprint 4); a confirmed act's bar leads to its Gig page. A cancelled
// Call is only readable by its venue and the acts who applied.
export const instant = false;

export default async function CallPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  const me = await viewer();
  const hrefs = appHrefs(lang);
  if (me.user && !me.role) redirect(hrefs.signUp);
  const artist = me.role === "artist" && me.user ? await readArtist(me.supabase, { userId: me.user.id }) : null;
  const call = await readOneCall(me.supabase, id, { lang, signedIn: !!me.user, artist });
  if (!call) notFound();
  const copy = artistAppCopy(lang);
  const [venueId, application, equipment] = await Promise.all([
    venueOf(me.supabase, id),
    artist ? readMyApplication(me.supabase, artist, id) : undefined,
    artist ? equipmentOptions(me.supabase, lang) : [],
  ]);
  // A confirmed act has its Gig page for this night.
  if (application?.status === "accepted") redirect(hrefs.gig(application.id));

  const page = (
    <CallPageLive
      copy={copy}
      call={call}
      artist={artist ? artistSummary(artist, lang) : visitorSummary}
      today={format(new Date(), "yyyy-MM-dd")}
      // The venue looking at its own Call goes back to its Calendar.
      backHref={me.role === "venue" ? hrefs.calendar : hrefs.calls}
      venueHref={venueId ? hrefs.venue(venueId) : undefined}
      venueId={venueId}
      signUpHref={me.user ? undefined : hrefs.signUp}
      application={application ? { status: application.status, appliedOn: application.appliedOn, venueConfirmed: application.venueConfirmed, artistConfirmed: application.artistConfirmed } : undefined}
      // A slot the venue offered is confirmed from Applications, with the dialog already open.
      confirmHref={application ? `${hrefs.applications}?confirm=${application.id}` : undefined}
      applicationId={application?.id}
      equipment={equipment}
      // The venue looking at its own Call (Preview as an act) can't apply.
      applyNote={me.role === "venue" ? copy.call.venueCannotApply : undefined}
      canFollow={!!artist}
      lang={lang}
    />
  );

  if (!artist) return <main className="min-h-dvh">{page}</main>;
  return (
    <ArtistAppShell copy={copy.shell} active="calls" actName={artist.name} hrefs={artistShellHrefs(lang)} hideTabsOnPhone>
      {page}
    </ArtistAppShell>
  );
}

async function venueOf(supabase: Awaited<ReturnType<typeof viewer>>["supabase"], id: string) {
  const { data } = await supabase.from("availabilities").select("venue_id").eq("id", id).maybeSingle();
  return (data?.venue_id as string | undefined) ?? undefined;
}

async function equipmentOptions(supabase: Awaited<ReturnType<typeof viewer>>["supabase"], lang: "fr" | "en") {
  const { data } = await supabase.from("equipment_tags").select("slug, label_en, label_fr").order("id");
  return (data ?? []).map((e) => ({ value: e.slug as string, label: (lang === "fr" ? (e.label_fr ?? e.label_en) : e.label_en) as string }));
}
