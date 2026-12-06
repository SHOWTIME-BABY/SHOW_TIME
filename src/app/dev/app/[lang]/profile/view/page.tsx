import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { ArtistProfile } from "@/components/artist-app/artist-profile";
import { artistView, readArtist, readGigs } from "../../../artist-data";
import { readVenue } from "../../../venue-data";
import { appHrefs, signedIn } from "../../../session";
import { artistShellHrefs } from "../artist-profile-page";

// The signed-in act's own profile on real data (Edit opens the editor). A venue lands on its venue page.
// Open http://localhost:3000/dev/app/fr/profile/view (or /en).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function MyProfilePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { supabase, user, role } = await signedIn(lang);
  const hrefs = appHrefs(lang);
  if (role === "venue") {
    const venue = await readVenue(supabase, { userId: user.id });
    redirect(venue ? hrefs.venue(venue.id) : hrefs.signUp);
  }
  const artist = await readArtist(supabase, { userId: user.id });
  if (!artist) redirect(hrefs.signUp);
  const [profile, gigs] = await Promise.all([artistView(supabase, artist, lang, true), readGigs(supabase, artist.id)]);

  return (
    <ArtistAppShell copy={artistAppCopy(lang).shell} active="profile" actName={artist.name} hrefs={artistShellHrefs(lang)}>
      <ArtistProfile
        copy={artistAppCopy(lang)}
        lang={lang}
        profile={profile}
        gigs={gigs.map((g) => ({ ...g, href: hrefs.venue(g.venueId) }))}
        today={format(new Date(), "yyyy-MM-dd")}
        hrefs={{ edit: hrefs.profile, settings: `/dev/artist/${lang}/settings` }}
      />
    </ArtistAppShell>
  );
}
