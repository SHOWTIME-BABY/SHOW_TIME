import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { UUID } from "../../../validate";
import { readVenueCall, readVenueGig } from "../../../booking-data";
import { unreadOnCall } from "../../../messages-data";
import { appHrefs } from "../../../session";
import { signedInVenue } from "../venue-frame";
import { CallShell, OverviewHeader, PhoneActions } from "./call-frame";
import { GigOverviewLive } from "./gig-overview-live";

// A Call's Overview for its venue, on real data in the TEST project (sprint 4): the lineup in
// running order with set and soundcheck times (Edit the times; drag or ⋯ to reorder, each slot
// keeping its time), open slots, the night hour by hour, Before the night (with the poster) and
// What the acts see. When an act dropped out, the notice comes first.
// Open http://localhost:3000/dev/app/fr/calendar/<Call id>, signed in as the venue.
export const instant = false;

export default async function CallOverviewPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  const { supabase, venue } = await signedInVenue(lang);
  const call = await readVenueCall(supabase, venue.id, id, lang);
  if (!call) notFound();
  const hrefs = appHrefs(lang);
  const { actApplications, suggestionId, ...gig } = await readVenueGig(supabase, call, lang, format(new Date(), "yyyy-MM-dd"), {
    applicants: hrefs.applicants(id),
    edit: hrefs.editCall(id),
    profile: hrefs.profile,
    message: (applicationId) => hrefs.callMessages(id, applicationId),
  });
  const unread = await unreadOnCall(supabase, id, venue.user_id);

  return (
    <CallShell supabase={supabase} venue={venue} lang={lang} callId={id}>
      <div className="flex min-h-dvh flex-col">
        <OverviewHeader call={call} lang={lang} pending={gig.pending} unread={unread} />
        <GigOverviewLive copy={venueGigCopy(lang)} lang={lang} gig={gig} callId={id} actApplications={actApplications} suggestionId={suggestionId} />
        <PhoneActions call={call} lang={lang} />
      </div>
    </CallShell>
  );
}
