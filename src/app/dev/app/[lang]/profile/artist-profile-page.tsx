import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { audienceCopy } from "@/i18n/app/audience";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { mostAskedFirst } from "@/components/artist-onboarding/equipment-order";
import { format } from "date-fns";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { artistEditorValues, pastGigs, readArtist } from "../../artist-data";
import { appHrefs } from "../../session";
import { ArtistProfileLive } from "./artist-profile-live";
import { PastGigsLive } from "./past-gigs-live";

/** The artist app's frame on real pages: Calls, Applications, Messages and Profile are real; Notifications still opens the sample screen. */
export function artistShellHrefs(lang: Locale) {
  const sample = `/dev/artist/${lang}`;
  return { calls: appHrefs(lang).calls, applications: appHrefs(lang).applications, inbox: appHrefs(lang).inbox, profile: appHrefs(lang).myProfile, notifications: `${sample}/notifications` };
}

// The act's profile editor on real data (the artist side of /dev/app/<lang>/profile).
export async function ArtistProfilePage({ supabase, userId, lang, openGigId, openSection }: { supabase: SupabaseClient; userId: string; lang: Locale; openGigId?: string; openSection?: "photos" }) {
  const artist = await readArtist(supabase, { userId });
  if (!artist) redirect(appHrefs(lang).signUp);
  const label = (row: { label_en: string; label_fr: string | null }) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);
  const [{ data: genres }, { data: equipment }, profile] = await Promise.all([
    supabase.from("genre_tags").select("slug, label_en, label_fr").order("id"),
    supabase.from("equipment_tags").select("slug, label_en, label_fr").order("id"),
    artistEditorValues(supabase, artist),
  ]);

  return (
    <ArtistAppShell copy={artistAppCopy(lang).shell} active="profile" actName={artist.name} hrefs={artistShellHrefs(lang)}>
      <ArtistProfileLive
        artistId={artist.id}
        copy={artistProfileEditorCopy(lang)}
        onboarding={artistOnboardingCopy(lang)}
        photoCopy={venueOnboardingCopy(lang)}
        audienceCopy={audienceCopy(lang)}
        genres={(genres ?? []).map((g) => ({ value: g.slug, label: label(g) }))}
        popularGenres={["rock", "indie", "punk", "folk", "electronic", "jazz", "hip-hop"]}
        genreCopy={venueAppCopy(lang).postCall.genres}
        equipment={mostAskedFirst(equipment ?? []).map((e) => ({ value: e.slug, label: label(e) }))}
        profile={profile}
        hrefs={{ profile: appHrefs(lang).myProfile }}
        pastGigCount={artist.past_gigs.length}
        initialSection={openSection}
        pastGigs={<PastGigsLive artistId={artist.id} copy={pastGigsCopy(lang)} lang={lang} gigs={pastGigs(artist, true)} today={format(new Date(), "yyyy-MM-dd")} openGigId={openGigId} />}
      />
    </ArtistAppShell>
  );
}
