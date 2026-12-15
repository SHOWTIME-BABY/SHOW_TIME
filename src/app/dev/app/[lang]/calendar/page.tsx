import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { appHrefs } from "../../session";
import { readVenueCalls } from "../../call-data";
import { CalendarLive } from "./calendar-live";
import { signedInVenue, VenueFrame } from "./venue-frame";

// The venue's Calendar on real data in the TEST project: its Calls (cancelled ones only in the
// List, decision 18 Nov 2026), Post a Call, Edit and Cancel this night.
// Open http://localhost:3000/dev/app/fr/calendar (or /en), signed in as a venue.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function CalendarPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ date?: string }> }) {
  const { lang } = await params;
  // ?date=YYYY-MM-DD after posting or editing: open on that night.
  const { date } = await searchParams;
  if (!hasLocale(lang)) notFound();
  const { supabase, venue } = await signedInVenue(lang);
  const hrefs = appHrefs(lang);
  const calls = await readVenueCalls(supabase, venue.id, lang, {
    review: hrefs.applicants,
    lineup: hrefs.callOverview,
    edit: hrefs.editCall,
    share: hrefs.call,
  });

  // "Review" in the stats opens the next night with applications waiting (else the next night).
  const today = format(new Date(), "yyyy-MM-dd");
  const upcoming = calls.filter((c) => c.date >= today && c.status !== "cancelled");
  const next = upcoming.find((c) => c.pending > 0) ?? upcoming[0];

  return (
    <VenueFrame supabase={supabase} venue={venue} lang={lang}>
      <CalendarLive
        copy={venueCalendarCopy(lang)}
        lang={lang}
        calls={calls}
        today={today}
        initialDate={typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined}
        hrefs={{ postCall: hrefs.postCall, applicants: next ? hrefs.applicants(next.id) : hrefs.calendar, message: `/dev/messages/${lang}` }}
      />
    </VenueFrame>
  );
}
