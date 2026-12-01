import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { settingsCopy } from "@/i18n/app/settings";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { VenueSettings } from "@/components/settings/venue-settings";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { sampleVenueAffected, sampleVenuePrefs } from "@/app/dev/fixtures/settings";

// The venue's Settings in the venue app frame (Wonder: Venue Desktop Settings), nothing saved
// (no sign-in yet). Open http://localhost:3000/dev/settings/en (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function VenueSettingsPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <VenueAppShell
      copy={venueAppCopy(lang).shell}
      active="settings"
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 9, inbox: 2 }}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <VenueSettings copy={settingsCopy(lang)} venueName="La Dame de Canton" prefs={sampleVenuePrefs(lang)} affected={sampleVenueAffected(lang)} />
    </VenueAppShell>
  );
}
