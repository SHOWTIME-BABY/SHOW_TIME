import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { settingsCopy } from "@/i18n/app/settings";
import { ArtistSettings } from "@/components/settings/artist-settings";
import { sampleArtistAffected, sampleArtistPrefs, sampleFollowedVenues } from "@/app/dev/fixtures/settings";
import { SettingsFrame } from "./frame";

// The act's Settings (Wonder: Artist Settings), from the gear on Profile. Nothing saved (no
// sign-in yet). Open http://localhost:3000/dev/artist/en/settings.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistSettingsPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const base = `/dev/artist/${lang}`;

  return (
    <SettingsFrame lang={lang}>
      <ArtistSettings
        copy={settingsCopy(lang)}
        actName="The Low End"
        prefs={sampleArtistPrefs(lang)}
        followingCount={sampleFollowedVenues(lang, base).length}
        affected={sampleArtistAffected(lang)}
        hrefs={{ back: `${base}/profile`, notifications: `${base}/settings/notifications`, following: `${base}/settings/following` }}
      />
    </SettingsFrame>
  );
}
