import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { settingsCopy } from "@/i18n/app/settings";
import { FollowedVenues } from "@/components/settings/artist-settings";
import { sampleFollowedVenues } from "@/app/dev/fixtures/settings";
import { SettingsFrame } from "../frame";

// The venues the act follows, with Unfollow. Open http://localhost:3000/dev/artist/en/settings/following.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function FollowedVenuesPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const base = `/dev/artist/${lang}`;

  return (
    <SettingsFrame lang={lang}>
      <FollowedVenues copy={settingsCopy(lang)} venues={sampleFollowedVenues(lang, base)} backHref={`${base}/settings`} />
    </SettingsFrame>
  );
}
