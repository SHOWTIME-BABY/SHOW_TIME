import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { GigOverview } from "@/components/venue-gig/gig-overview";
import { sampleVenueGig } from "@/app/dev/fixtures/venue-gig";
import { CallFrame } from "./call-frame";

// A Call's Overview tab inside the venue app frame, with sample data and nothing saved (no sign-in
// yet). Open http://localhost:3000/dev/call/en, or /dev/call/en?dropout=1 for the drop-out notice.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function CallOverviewPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ dropout?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { dropout } = await searchParams;
  await connection(); // the notifications' "2h ago" is read per request.
  const gig = sampleVenueGig(lang, `/dev/call/${lang}`, dropout === "1");
  gig.hrefs = { applicants: `/dev/applicants/${lang}`, edit: `/dev/post-call/${lang}`, profile: `/dev/venue-profile/${lang}` };

  return (
    <CallFrame lang={lang} current="overview">
      <GigOverview copy={venueGigCopy(lang)} lang={lang} gig={gig} />
    </CallFrame>
  );
}
