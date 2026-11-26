import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { CallFeed } from "@/components/artist-app/call-feed";
import { sampleArtist, sampleCalls } from "@/app/dev/fixtures/artist-calls";

// The artist's Call feed in the artist app frame, with sample Calls (no sign-in yet).
// Open http://localhost:3000/dev/artist/en (or /fr). Phones get the tab bar, desktops the top bar.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistFeedPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const copy = artistAppCopy(lang);
  const artist = sampleArtist(lang);
  const base = `/dev/artist/${lang}`;

  return (
    <ArtistAppShell
      copy={copy.shell}
      active="calls"
      actName={artist.actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true, notifications: true }}
    >
      <CallFeed
        copy={copy}
        lang={lang}
        calls={sampleCalls(lang, today)}
        today={today}
        cities={["Paris", "Lyon"]}
        city="Paris"
        genres={artist.genres}
        hrefs={{ callBase: `${base}/call`, notifications: `${base}/notifications` }}
        unreadNotifications
      />
    </ArtistAppShell>
  );
}
