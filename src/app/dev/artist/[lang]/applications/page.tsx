import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { MyApplications } from "@/components/artist-app/my-applications";
import { sampleApplications, sampleArtist } from "@/app/dev/fixtures/artist-calls";

// The artist's Applications in the artist app frame, with sample applications (no sign-in yet).
// Open http://localhost:3000/dev/artist/en/applications (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistApplicationsPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const copy = artistAppCopy(lang);
  const base = `/dev/artist/${lang}`;

  return (
    <ArtistAppShell
      copy={copy.shell}
      active="applications"
      actName={sampleArtist(lang).actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ applications: true, inbox: true, notifications: true }}
    >
      <MyApplications copy={copy} lang={lang} applications={sampleApplications(lang, today)} today={today} hrefs={{ callBase: `${base}/call`, calls: base, inbox: `${base}/inbox`, gigBase: `${base}/gig` }} />
    </ArtistAppShell>
  );
}
