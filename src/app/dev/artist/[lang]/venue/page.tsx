import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { venuePageCopy } from "@/i18n/app/venue-page";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { VenuePage } from "@/components/artist-app/venue-page";
import { sampleArtist } from "@/app/dev/fixtures/artist-calls";
import { sampleVenuePage } from "@/app/dev/fixtures/venue-page";

// A venue as artists see it, in the artist app frame, with sample data (no sign-in yet).
// Open http://localhost:3000/dev/artist/en/venue (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function VenuePagePreview({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const base = `/dev/artist/${lang}`;

  return (
    <ArtistAppShell
      copy={artistAppCopy(lang).shell}
      active="calls"
      actName="The Low End"
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true }}
      hideTabsOnPhone
    >
      <VenuePage copy={venuePageCopy(lang)} lang={lang} venue={sampleVenuePage(lang, today)} needs={sampleArtist(lang).backline} hrefs={{ back: base, callBase: `${base}/call` }} />
    </ArtistAppShell>
  );
}
