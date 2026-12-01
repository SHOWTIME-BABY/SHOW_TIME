import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { settingsCopy } from "@/i18n/app/settings";
import { ArtistNotificationSettings } from "@/components/settings/artist-settings";
import { sampleArtistPrefs } from "@/app/dev/fixtures/settings";
import { SettingsFrame } from "../frame";

// The act's notification switches (Wonder: Artist Settings Notifications). Open
// http://localhost:3000/dev/artist/en/settings/notifications.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistNotificationSettingsPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <SettingsFrame lang={lang}>
      <ArtistNotificationSettings copy={settingsCopy(lang)} prefs={sampleArtistPrefs(lang)} backHref={`/dev/artist/${lang}/settings`} />
    </SettingsFrame>
  );
}
