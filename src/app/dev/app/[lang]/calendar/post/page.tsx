import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { PostCallLive } from "../post-call-live";
import { postCallProps } from "../post-call-props";
import { signedInVenue, VenueFrame } from "../venue-frame";

// Post a Call on real data in the TEST project: Publish saves one Call per night picked.
// Open http://localhost:3000/dev/app/fr/calendar/post (?date=YYYY-MM-DD from an empty day).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function PostCallPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ date?: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { date } = await searchParams;
  const { supabase, venue } = await signedInVenue(lang);
  const props = await postCallProps(supabase, venue, lang);

  return (
    <VenueFrame supabase={supabase} venue={venue} lang={lang}>
      <PostCallLive {...props} initialDates={typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? [date] : undefined} />
    </VenueFrame>
  );
}
