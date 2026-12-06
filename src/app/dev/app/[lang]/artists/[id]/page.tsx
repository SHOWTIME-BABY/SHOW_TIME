import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { ArtistProfile } from "@/components/artist-app/artist-profile";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { artistView, readArtist, readGigs } from "../../../artist-data";
import { appHrefs, signedIn } from "../../../session";
import { readVenue, venueLine, venuePhotoUrl } from "../../../venue-data";
import { artistShellHrefs } from "../../profile/artist-profile-page";

// An act's profile as venues see it, on real data in the TEST project. Logged-in only: visitors
// see nothing about artists (decision 21 Nov 2026; the database refuses them). The act itself
// lands on its own profile.
// Open http://localhost:3000/dev/app/fr/artists/<artist id>.
export const instant = false;

export default async function ArtistPublicPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, user, role } = await signedIn(lang);
  const hrefs = appHrefs(lang);
  const artist = await readArtist(supabase, { id });
  if (!artist) notFound();
  if (artist.user_id === user.id) redirect(hrefs.myProfile);
  const [profile, gigs] = await Promise.all([artistView(supabase, artist, lang), readGigs(supabase, artist.id)]);

  const page = (
    <ArtistProfile
      copy={artistAppCopy(lang)}
      lang={lang}
      profile={profile}
      gigs={gigs.map((g) => ({ ...g, href: hrefs.venue(g.venueId) }))}
      today={format(new Date(), "yyyy-MM-dd")}
      hrefs={{ edit: hrefs.profile, settings: hrefs.profile }}
      asVisitor
    />
  );

  if (role === "venue") {
    const venue = await readVenue(supabase, { userId: user.id });
    if (!venue) redirect(hrefs.signUp);
    return (
      <VenueAppShell
        copy={venueAppCopy(lang).shell}
        active="applicants"
        venue={{ name: venue.name, details: venueLine(venue, venueOnboardingCopy(lang), true), coverSrc: venue.photos[0] ? venuePhotoUrl(supabase, venue.photos[0]) : undefined }}
        hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: hrefs.profile, settings: `/dev/settings/${lang}` }}
      >
        {page}
      </VenueAppShell>
    );
  }
  const mine = await readArtist(supabase, { userId: user.id });
  return (
    <ArtistAppShell copy={artistAppCopy(lang).shell} active="calls" actName={mine?.name ?? ""} hrefs={artistShellHrefs(lang)}>
      {page}
    </ArtistAppShell>
  );
}
