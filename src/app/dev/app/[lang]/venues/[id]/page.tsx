import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venuePageCopy } from "@/i18n/app/venue-page";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { artistView, readArtist } from "../../../artist-data";
import { appHrefs, viewer } from "../../../session";
import { readVenue, venuePageData } from "../../../venue-data";
import { artistShellHrefs } from "../../profile/artist-profile-page";
import { VenuePageLive } from "./venue-page-live";

// A venue as artists see it, on real data in the TEST project. Open to visitors too (decision
// 21 Nov 2026), who see the open Calls without their pay (decision 2 Dec 2026).
// Open http://localhost:3000/dev/app/fr/venues/<venue id>.
export const instant = false;

export default async function VenuePublicPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const me = await viewer();
  const venue = await readVenue(me.supabase, { id });
  if (!venue) notFound();
  const hrefs = appHrefs(lang);

  const artist = me.role === "artist" && me.user ? await readArtist(me.supabase, { userId: me.user.id }) : null;
  const needs = artist ? (await artistView(me.supabase, artist, lang)).backline : [];
  const data = await venuePageData(me.supabase, venue, {
    lang,
    copy: venueOnboardingCopy(lang),
    signedIn: !!me.user,
    artistId: artist?.id,
    today: format(new Date(), "yyyy-MM-dd"),
  });

  const page = (
    <VenuePageLive
      venueId={venue.id}
      viewer={artist ? "artist" : me.user ? "venue" : "visitor"}
      signUpHref={hrefs.signUp}
      copy={venuePageCopy(lang)}
      lang={lang}
      venue={data}
      needs={needs}
      // The Call page isn't on real data yet: Calls open the sample one.
      hrefs={{ back: artist ? artistShellHrefs(lang).calls : me.user ? hrefs.profile : lang === "fr" ? "/" : "/en", callBase: `/dev/artist/${lang}/call` }}
    />
  );

  if (artist)
    return (
      <ArtistAppShell copy={artistAppCopy(lang).shell} active="calls" actName={artist.name} hrefs={artistShellHrefs(lang)} hideTabsOnPhone>
        {page}
      </ArtistAppShell>
    );
  // Visitors, and the venue looking at its own page: the page on its own.
  return <main className="min-h-dvh">{page}</main>;
}
