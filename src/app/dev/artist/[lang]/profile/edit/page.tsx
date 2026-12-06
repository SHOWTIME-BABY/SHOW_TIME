import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { audienceCopy } from "@/i18n/app/audience";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { ArtistProfileEditor, type ArtistProfileValues } from "@/components/artist-profile/artist-profile-editor";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { sampleArtist, sampleProfile } from "@/app/dev/fixtures/artist-calls";
import { PastGigsSample } from "@/app/dev/fixtures/past-gigs-sample";
import { pastGigsCopy } from "@/i18n/app/past-gigs";

// The act's profile editor in the artist app frame, filled from the sample profile, nothing saved
// (no sign-in yet). Open http://localhost:3000/dev/artist/en/profile/edit (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistProfileEditPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const base = `/dev/artist/${lang}`;
  const p = sampleProfile(lang);
  const label = (row: { label_en: string; label_fr: string }) => (lang === "fr" ? row.label_fr : row.label_en);
  const profile: ArtistProfileValues = {
    name: p.actName,
    city: p.homeBase,
    bio: p.bio ?? "",
    usualAudience: "30_to_70",
    photos: p.photos.map((src, i) => ({ id: `photo-${i}`, src })),
    members: sampleArtist(lang).members ?? [],
    genres: p.genres.map((g) => g.slug),
    links: [...p.music, ...p.videos].map((m) => m.url),
    needs: sampleArtist(lang).bandNeeds ?? [],
    riderName: p.technicalRiderUrl ? "rider.pdf" : undefined,
    socials: p.socialLinks,
  };

  return (
    <ArtistAppShell
      copy={artistAppCopy(lang).shell}
      active="profile"
      actName={p.actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true }}
    >
      <ArtistProfileEditor
        copy={artistProfileEditorCopy(lang)}
        onboarding={artistOnboardingCopy(lang)}
        photoCopy={venueOnboardingCopy(lang)}
        audienceCopy={audienceCopy(lang)}
        genres={genreTags.map((g) => ({ value: g.slug, label: label(g) }))}
        popularGenres={["rock", "indie", "punk", "folk", "electronic", "jazz", "hip-hop"]}
        genreCopy={venueAppCopy(lang).postCall.genres}
        equipment={equipmentTags.map((e) => ({ value: e.slug, label: label(e) }))}
        profile={profile}
        hrefs={{ profile: `${base}/profile` }}
        pastGigCount={p.pastGigs.length}
        pastGigs={<PastGigsSample copy={pastGigsCopy(lang)} lang={lang} gigs={p.pastGigs} today="2026-12-06" />}
      />
    </ArtistAppShell>
  );
}
