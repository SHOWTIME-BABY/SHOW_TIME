import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "@/i18n/config";
import { applicantsCopy } from "@/i18n/app/applicants";
import { UUID } from "../../../../validate";
import { readApplicants, readVenueCall, reviewCall } from "../../../../booking-data";
import { unreadOnCall } from "../../../../messages-data";
import { appHrefs } from "../../../../session";
import { signedInVenue } from "../../venue-frame";
import { CallShell } from "../call-frame";
import { ReviewApplicantsLive } from "./review-applicants-live";

// A Call's Applicants for its venue, on real data in the TEST project (sprint 4): Pending,
// Shortlisted, Confirmed, Not selected; Shortlist, Not selected and Confirm saved through the
// database's own functions, with Undo for a few seconds (not once both sides said yes).
// Open http://localhost:3000/dev/app/fr/calendar/<Call id>/applicants, signed in as the venue.
export const instant = false;

export default async function ApplicantsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  await connection(); // "now" is read per request, for "applied 2 h ago".
  const { supabase, venue } = await signedInVenue(lang);
  const call = await readVenueCall(supabase, venue.id, id, lang);
  if (!call) notFound();
  const hrefs = appHrefs(lang);
  const [review, applications, unread] = await Promise.all([reviewCall(supabase, call, venue.name, lang), readApplicants(supabase, id, lang), unreadOnCall(supabase, id, venue.user_id)]);

  return (
    <CallShell supabase={supabase} venue={venue} lang={lang} callId={id}>
      <ReviewApplicantsLive
        copy={applicantsCopy(lang)}
        lang={lang}
        call={review}
        applications={applications}
        now={new Date().toISOString()}
        callId={id}
        // "Message" adds ?application=<id>: the Messages tab opens on that act's conversation.
        hrefs={{ overview: hrefs.callOverview(id), communication: hrefs.communication(id), messages: hrefs.callMessages(id), edit: hrefs.editCall(id) }}
        unreadMessages={unread || undefined}
      />
    </CallShell>
  );
}
