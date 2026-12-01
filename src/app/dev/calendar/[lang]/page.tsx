import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { sampleVenueCalls } from "@/app/dev/fixtures/venue-calls";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { VenueNotifications } from "@/components/notifications/venue-notifications";
import { notificationsCopy } from "@/i18n/app/notifications";
import { sampleVenueNotifications } from "@/app/dev/fixtures/notifications";
import { VenueCalendar } from "@/components/venue-calendar/venue-calendar";

// The venue's Calendar, its landing page, inside the venue app frame, with sample Calls and
// nothing saved (no sign-in yet). The sample month is September 2026, so "today" is pinned to
// 10 Sept 2026. Open http://localhost:3000/dev/calendar/en (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

const today = "2026-09-10";

export default async function CalendarPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // the notifications' "2h ago" is read per request.
  const base = `/dev`;

  return (
    <VenueAppShell
      copy={venueAppCopy(lang).shell}
      active="calendar"
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 9, inbox: 2 }}
      bell={<VenueNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleVenueNotifications(lang, new Date(), `/dev/applicants/${lang}`)} now={new Date().toISOString()} settingsHref={`/dev/settings/${lang}#settings-notifications`} />}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <VenueCalendar
        copy={venueCalendarCopy(lang)}
        lang={lang}
        calls={sampleVenueCalls(lang, base).map((c) => ({ ...c, hrefs: { ...c.hrefs, review: `/dev/applicants/${lang}`, edit: `/dev/post-call/${lang}` } }))}
        today={today}
        hrefs={{ postCall: `/dev/post-call/${lang}`, applicants: `/dev/applicants/${lang}`, message: "#" }}
      />
    </VenueAppShell>
  );
}
