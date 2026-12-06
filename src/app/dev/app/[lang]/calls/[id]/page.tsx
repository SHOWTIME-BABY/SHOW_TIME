import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { UUID } from "../../../validate";
import { readArtist } from "../../../artist-data";
import { artistSummary, readOneCall, visitorSummary } from "../../../call-data";
import { appHrefs, viewer } from "../../../session";
import { artistShellHrefs } from "../../profile/artist-profile-page";
import { CallPageLive } from "./call-page-live";

// One Call as artists see it, on real data in the TEST project. Visitors see it without the pay
// (decision 2 Dec 2026) and are asked to sign up to apply. Applying itself is the next sprint, so
// Apply is off for now. A cancelled Call is only readable by its venue and the acts who applied.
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
  const venueId = await venueOf(me.supabase, id);

  const page = (
    <CallPageLive
      copy={copy}
      lang={lang}
      call={call}
      artist={artist ? artistSummary(artist, lang) : visitorSummary}
      today={format(new Date(), "yyyy-MM-dd")}
      // The venue looking at its own Call goes back to its Calendar.
      backHref={me.role === "venue" ? hrefs.calendar : hrefs.calls}
      venueHref={venueId ? hrefs.venue(venueId) : undefined}
      venueId={venueId}
      signUpHref={me.user ? undefined : hrefs.signUp}
      applyNote={copy.call.applySoon}
      canFollow={!!artist}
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
