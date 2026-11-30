import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { GigPage } from "@/components/artist-app/gig-page";
import { sampleActs, sampleArtist, sampleGig } from "@/app/dev/fixtures/artist-calls";

// A confirmed gig (by application id) in the artist app frame, with sample data.
// Open http://localhost:3000/dev/artist/en/gig/a-boule (coming up) or /gig/a-petitbain (played).
export const instant = false;

export default async function ArtistGigPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const gig = sampleGig(lang, today, id);
  if (!gig) notFound();
  const copy = artistAppCopy(lang);
  const artist = sampleArtist(lang);
  const base = `/dev/artist/${lang}`;

  return (
    <ArtistAppShell
      copy={copy.shell}
      active="applications"
      actName={artist.actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true, notifications: true }}
      hideTabsOnPhone
    >
      <GigPage copy={copy} lang={lang} gig={gig} backline={artist.backline} today={today} hrefs={{ back: `${base}/applications`, message: `${base}/inbox/${id}`, groupChat: gig.groupChat ? `${base}/inbox/group-${id}` : undefined }} acts={sampleActs(lang)} />
    </ArtistAppShell>
  );
}
