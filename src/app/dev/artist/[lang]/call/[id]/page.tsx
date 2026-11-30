import { connection } from "next/server";
import { notFound } from "next/navigation";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { CallPage } from "@/components/artist-app/call-page";
import { sampleApplications, sampleArtist, sampleCalls } from "@/app/dev/fixtures/artist-calls";

// One Call as the artist sees it, with the Apply sheet. Nothing is saved (no sign-in yet).
// Open it from the feed: http://localhost:3000/dev/artist/en.
export const instant = false;

export default async function ArtistCallPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  await connection();
  const today = format(new Date(), "yyyy-MM-dd");
  const copy = artistAppCopy(lang);
  const artist = sampleArtist(lang);
  const call = [...sampleCalls(lang, today), ...sampleApplications(lang, today).map((a) => a.call)].find((c) => c.id === id);
  if (!call) notFound();
  const base = `/dev/artist/${lang}`;

  return (
    <ArtistAppShell
      copy={copy.shell}
      active="calls"
      actName={artist.actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true, notifications: true }}
      hideTabsOnPhone
    >
      <CallPage copy={copy} lang={lang} call={call} artist={artist} today={today} backHref={base} venueHref={`${base}/venue`} equipment={equipmentTags.map((e) => ({ value: e.slug, label: lang === "fr" ? e.label_fr : e.label_en }))} />
    </ArtistAppShell>
  );
}
