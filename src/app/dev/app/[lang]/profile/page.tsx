import { notFound, redirect } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venueProfileCopy } from "@/i18n/app/venue-profile";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { appHrefs, signedIn } from "../../session";
import { editorValues, readContacts, readEquipment, readVenue, venueLine, venuePhotoUrl } from "../../venue-data";
import { ArtistProfilePage } from "./artist-profile-page";
import { VenueProfileLive } from "./venue-profile-live";

// The signed-in person's profile editor, on real data in the TEST project: a venue's or an act's,
// by their role. Not signed in, or no profile yet: the sign-up, which picks up where they left off.
// Open http://localhost:3000/dev/app/fr/profile (or /en). ?gig=<past gig id> opens that gig's sheet
// (Add proof on the act's own profile).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ProfilePage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ gig?: string }> }) {
  const { lang } = await params;
  const { gig } = await searchParams;
  if (!hasLocale(lang)) notFound();
  const { supabase, user, role } = await signedIn(lang);
  const hrefs = appHrefs(lang);

  if (role === "artist") return <ArtistProfilePage supabase={supabase} userId={user.id} lang={lang} openGigId={typeof gig === "string" ? gig : undefined} />;

  const venue = await readVenue(supabase, { userId: user.id });
  if (!venue) redirect(hrefs.signUp);
  const onboarding = venueOnboardingCopy(lang);
  const [equipment, contacts] = await Promise.all([readEquipment(supabase, venue, onboarding, lang), readContacts(supabase, venue.id)]);
  const shell = venueAppCopy(lang).shell;

  return (
    <VenueAppShell
      copy={shell}
      active="profile"
      venue={{ name: venue.name, details: venueLine(venue, onboarding, true), coverSrc: venue.photos[0] ? venuePhotoUrl(supabase, venue.photos[0]) : undefined }}
      // Calendar, applicants and messages aren't on real data yet: they open the sample screens.
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: hrefs.profile, settings: `/dev/settings/${lang}` }}
    >
      <VenueProfileLive
        venueId={venue.id}
        copy={venueProfileCopy(lang)}
        onboarding={onboarding}
        lang={lang}
        groups={equipment.groups}
        models={equipment.models}
        profile={editorValues(supabase, venue, equipment, contacts)}
        publicHref={hrefs.venue(venue.id)}
      />
    </VenueAppShell>
  );
}
