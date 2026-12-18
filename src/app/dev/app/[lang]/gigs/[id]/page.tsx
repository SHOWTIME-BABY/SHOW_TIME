import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { UUID } from "../../../validate";
import { readArtist } from "../../../artist-data";
import { artistSummary } from "../../../call-data";
import { readArtistGig, recommendableActs } from "../../../booking-data";
import { gigChatLine } from "../../../messages-data";
import { appHrefs, signedIn } from "../../../session";
import { artistShellHrefs } from "../../profile/artist-profile-page";
import { GigPageLive } from "./gig-page-live";

// A confirmed gig (by application id) as the act sees it, on real data in the TEST project
// (sprint 4): the bill in running order, set and soundcheck times, the contact for the night and
// the load-in note (only acts on the bill get these), the poster, Drop out and Recommend.
// Open it from Applications → Confirmed.
export const instant = false;

export default async function GigPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  const { supabase, user, role } = await signedIn(lang);
  const hrefs = appHrefs(lang);
  if (role !== "artist") redirect(hrefs.calendar);
  const artist = await readArtist(supabase, { userId: user.id });
  if (!artist) redirect(hrefs.signUp);
  const gig = await readArtistGig(supabase, artist, id, lang);
  // Not the act's, or not on the bill (any more): its applications say where it stands.
  if (!gig) redirect(hrefs.applications);
  const copy = artistAppCopy(lang);
  const today = format(new Date(), "yyyy-MM-dd");
  // The night's group chat, once the venue opened it.
  gig.groupChat = await gigChatLine(supabase, gig.application.call.id, user.id, lang, today);

  return (
    <ArtistAppShell copy={copy.shell} active="applications" actName={artist.name} hrefs={artistShellHrefs(lang)} hideTabsOnPhone>
      <GigPageLive
        copy={copy}
        lang={lang}
        gig={gig}
        // Acts add posters unless the venue keeps it to itself. They replace their own (one poster
        // per act) or one another act added, never the venue's poster for the night.
        posterEmpty={gig.postersVenueOnly ? "waiting" : "upload"}
        posterReplace={!gig.postersVenueOnly && !gig.posterFromVenue}
        posterOwn={gig.posterPerAct}
        callId={gig.application.call.id}
        backline={artistSummary(artist, lang).backline}
        today={today}
        hrefs={{ back: hrefs.applications, message: hrefs.thread(id), groupChat: hrefs.thread(`group-${id}`) }}
        acts={await recommendableActs(supabase, artist)}
      />
    </ArtistAppShell>
  );
}
