import "server-only";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { appHrefs, signedIn, venueShellHrefs } from "../../session";
import { readVenue, venueLine, venuePhotoUrl, type VenueRow } from "../../venue-data";

/** The signed-in venue, or the right place for anyone else (an act goes to its feed). */
export async function signedInVenue(lang: Locale): Promise<{ supabase: SupabaseClient; venue: VenueRow }> {
  const { supabase, user, role } = await signedIn(lang);
  if (role !== "venue") redirect(appHrefs(lang).calls);
  const venue = await readVenue(supabase, { userId: user.id });
  if (!venue) redirect(appHrefs(lang).signUp);
  return { supabase, venue };
}

/** The venue app's frame around a real page. */
export function VenueFrame({ supabase, venue, lang, children }: { supabase: SupabaseClient; venue: VenueRow; lang: Locale; children: React.ReactNode }) {
  return (
    <VenueAppShell
      copy={venueAppCopy(lang).shell}
      active="calendar"
      venue={{ name: venue.name, details: venueLine(venue, venueOnboardingCopy(lang), true), coverSrc: venue.photos[0] ? venuePhotoUrl(supabase, venue.photos[0]) : undefined }}
      hrefs={venueShellHrefs(lang)}
    >
      {children}
    </VenueAppShell>
  );
}
