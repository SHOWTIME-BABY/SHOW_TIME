import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { readArtist } from "../../artist-data";
import { readMyApplications } from "../../booking-data";
import { appHrefs, signedIn } from "../../session";
import { artistShellHrefs } from "../profile/artist-profile-page";
import { MyApplicationsLive } from "./my-applications-live";

// The act's applications on real data in the TEST project (sprint 4): Active (pending and
// shortlisted, with Confirm availability), Confirmed (opens the Gig page), Closed, Dropped out.
// Open http://localhost:3000/dev/app/fr/applications, signed in as an act.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ApplicationsPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ confirm?: string }> }) {
  const { lang } = await params;
  const { confirm } = await searchParams;
  if (!hasLocale(lang)) notFound();
  const { supabase, user, role } = await signedIn(lang);
  const hrefs = appHrefs(lang);
  if (role !== "artist") redirect(hrefs.calendar);
  const artist = await readArtist(supabase, { userId: user.id });
  if (!artist) redirect(hrefs.signUp);
  const applications = await readMyApplications(supabase, artist, lang);
  const copy = artistAppCopy(lang);

  return (
    <ArtistAppShell copy={copy.shell} active="applications" actName={artist.name} hrefs={artistShellHrefs(lang)}>
      <MyApplicationsLive
        copy={copy}
        lang={lang}
        applications={applications}
        confirmId={typeof confirm === "string" ? confirm : undefined}
        today={format(new Date(), "yyyy-MM-dd")}
        // Calls open on their page, confirmed gigs on the Gig page. Messages aren't on real data yet.
        hrefs={{ callBase: `/dev/app/${lang}/calls`, calls: hrefs.calls, inbox: `/dev/artist/${lang}/inbox`, gigBase: `/dev/app/${lang}/gigs` }}
      />
    </ArtistAppShell>
  );
}
