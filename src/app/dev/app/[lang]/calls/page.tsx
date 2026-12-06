import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { CallFeed } from "@/components/artist-app/call-feed";
import { readArtist } from "../../artist-data";
import { readOpenCalls, town } from "../../call-data";
import { appHrefs, viewer } from "../../session";
import { artistShellHrefs } from "../profile/artist-profile-page";

// The artist's feed of open Calls (and its calendar view) on real data in the TEST project.
// Open to visitors too (decision 21 Nov 2026), who see the Calls without their pay (2 Dec 2026).
// A venue goes to its own Calendar. Open http://localhost:3000/dev/app/fr/calls (or /en).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function CallsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const me = await viewer();
  const hrefs = appHrefs(lang);
  if (me.role === "venue") redirect(hrefs.calendar);
  if (me.user && !me.role) redirect(hrefs.signUp);
  const artist = me.user ? await readArtist(me.supabase, { userId: me.user.id }) : null;
  if (me.user && !artist) redirect(hrefs.signUp);

  const today = format(new Date(), "yyyy-MM-dd");
  const calls = await readOpenCalls(me.supabase, { lang, signedIn: !!me.user, artist }, today);
  const copy = artistAppCopy(lang);
  // The cities with open Calls; the act's own first when it has Calls there.
  const cities = [...new Set(calls.map((c) => c.venue.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, lang));
  const home = town(artist?.home_city);
  const city = cities.includes(home) ? home : (cities[0] ?? (home || "Paris"));
  const label = (row: { label_en: string; label_fr: string | null }) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);

  const feed = (
    <CallFeed
      copy={copy}
      lang={lang}
      calls={calls}
      today={today}
      cities={cities.length ? cities : [city]}
      city={city}
      genres={(artist?.artist_genres ?? []).flatMap((g) => (g.genre_tags ? [{ slug: g.genre_tags.slug, label: label(g.genre_tags) }] : []))}
      hrefs={{ callBase: hrefs.calls, notifications: artistShellHrefs(lang).notifications }}
      signUpHref={artist ? undefined : hrefs.signUp}
    />
  );

  if (!artist) return <main className="min-h-dvh">{feed}</main>;
  return (
    <ArtistAppShell copy={copy.shell} active="calls" actName={artist.name} hrefs={artistShellHrefs(lang)}>
      {feed}
    </ArtistAppShell>
  );
}
