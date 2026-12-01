import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { VenueNotifications } from "@/components/notifications/venue-notifications";
import { notificationsCopy } from "@/i18n/app/notifications";
import { sampleVenueNotifications } from "@/app/dev/fixtures/notifications";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { PostCallPreview } from "./post-call-preview";

// Post a Call inside the venue app frame, with a sample venue and nothing saved (no sign-in yet).
// Open http://localhost:3000/dev/post-call/en (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function PostCallPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ date?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  // ?date=YYYY-MM-DD from an empty day on the Calendar.
  const { date } = await searchParams;
  await connection(); // "today" is read per request, not frozen at build time.
  const today = new Date();
  const copy = venueAppCopy(lang);
  const iso = (offset: number) => format(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset), "yyyy-MM-dd");

  return (
    <VenueAppShell
      copy={copy.shell}
      active="calendar"
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 9, inbox: 2 }}
      bell={<VenueNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleVenueNotifications(lang, new Date(), `/dev/applicants/${lang}`)} now={new Date().toISOString()} settingsHref={`/dev/settings/${lang}#settings-notifications`} />}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <PostCallPreview
        copy={copy.postCall}
        lang={lang}
        today={iso(0)}
        genres={genreTags.map((g) => ({ value: g.slug, label: lang === "fr" ? g.label_fr : g.label_en }))}
        existingCallDates={[iso(3), iso(9)]}
        initialDates={date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? [date] : undefined}
        contacts={[{ id: "tom", name: "Tom", role: lang === "fr" ? "Ingé son" : "Sound engineer", phone: "+33 6 12 34 56 78" }]}
        loadInNotes={lang === "fr" ? "Porte de service rue Lacuée, sonnez" : "Side door on rue Lacuée, ring the bell"}
        backline={
          lang === "fr"
            ? "Batterie, 4 micros, sono 2 kW, ampli guitare. Pas d'ampli basse."
            : "Drum kit, 4 mics, PA 2 kW, guitar amp. No bass amp."
        }
      />
    </VenueAppShell>
  );
}
