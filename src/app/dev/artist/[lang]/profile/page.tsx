import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { ArtistProfile } from "@/components/artist-app/artist-profile";
import { sampleApplications, sampleProfile } from "@/app/dev/fixtures/artist-calls";

// The act's own profile in the artist app frame, with sample data (no sign-in yet).
// Open http://localhost:3000/dev/artist/en/profile (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistProfilePage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const copy = artistAppCopy(lang);
  const profile = sampleProfile(lang);
  const base = `/dev/artist/${lang}`;
  const gigs = sampleApplications(lang, today)
    .filter((a) => a.status === "accepted")
    .map((a) => ({ id: a.id, venueName: a.call.venue.name, date: a.call.date, href: `${base}/gig/${a.id}` }));

  return (
    <ArtistAppShell
      copy={copy.shell}
      active="profile"
      actName={profile.actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true, notifications: true }}
    >
      <ArtistProfile copy={copy} lang={lang} profile={profile} gigs={gigs} today={today} hrefs={{ edit: `${base}/profile/edit`, settings: `${base}/settings` }} />
    </ArtistAppShell>
  );
}
