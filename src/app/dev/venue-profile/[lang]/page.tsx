import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venueProfileCopy } from "@/i18n/app/venue-profile";
import { notificationsCopy } from "@/i18n/app/notifications";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { VenueNotifications } from "@/components/notifications/venue-notifications";
import { VenueProfileEditor } from "@/components/venue-profile/venue-profile-editor";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { gearModels } from "@/app/dev/fixtures/gear-models";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { sampleVenueNotifications } from "@/app/dev/fixtures/notifications";
import { sampleVenueProfile } from "@/app/dev/fixtures/venue-profile";

// The venue profile editor inside the venue app frame, with a sample venue and nothing saved
// (no sign-in yet). Open http://localhost:3000/dev/venue-profile/en (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function VenueProfilePage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // the notifications' "2h ago" is read per request.
  const onboarding = venueOnboardingCopy(lang);

  return (
    <VenueAppShell
      copy={venueAppCopy(lang).shell}
      active="profile"
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 9, inbox: 2 }}
      bell={<VenueNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleVenueNotifications(lang, new Date(), `/dev/applicants/${lang}`)} now={new Date().toISOString()} settingsHref={`/dev/settings/${lang}#settings-notifications`} />}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <VenueProfileEditor
        copy={venueProfileCopy(lang)}
        onboarding={onboarding}
        lang={lang}
        groups={groupEquipment(equipmentTags, onboarding, lang)}
        models={groupModels(gearModels)}
        profile={sampleVenueProfile(lang)}
        demand={{ item: "bass-combo-amp", count: 12 }}
      />
    </VenueAppShell>
  );
}
