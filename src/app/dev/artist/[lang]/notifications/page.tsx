import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { notificationsCopy } from "@/i18n/app/notifications";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { ArtistNotifications } from "@/components/notifications/artist-notifications";
import { sampleArtistNotifications } from "@/app/dev/fixtures/notifications";

// The act's Notifications in the artist app frame, with sample news (no sign-in yet). The push
// prompt shows because the sample act has applied. Open http://localhost:3000/dev/artist/en/notifications.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistNotificationsPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "now" is read per request, for "2h ago".
  const now = new Date();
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
      <ArtistNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleArtistNotifications(lang, now, base)} now={now.toISOString()} askPush hrefs={{ back: base }} />
    </ArtistAppShell>
  );
}
