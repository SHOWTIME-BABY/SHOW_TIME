import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { UUID } from "../../../../validate";
import { readVenueCall, readVenueGig } from "../../../../booking-data";
import { appHrefs } from "../../../../session";
import { signedInVenue } from "../../venue-frame";
import { CallShell, OverviewHeader } from "../call-frame";
import { CommunicationLive } from "./communication-live";

// A Call's « Communication » tab for its venue (round 2026-12-15-3, decided 15 Dec 2026): what
// announcing the concert needs, apart from the night's to-dos. The poster (one for the night, or
// one per act when the venue switches it on) and each act's press kit, on real data in the TEST project.
// Open http://localhost:3000/dev/app/fr/calendar/<Call id>/communication, signed in as the venue.
export const instant = false;

export default async function CallCommunicationPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  const { supabase, venue } = await signedInVenue(lang);
  const call = await readVenueCall(supabase, venue.id, id, lang);
  if (!call) notFound();
  const hrefs = appHrefs(lang);
  const { actApplications, ...gig } = await readVenueGig(supabase, call, lang, format(new Date(), "yyyy-MM-dd"), {
    applicants: hrefs.applicants(id),
    edit: hrefs.editCall(id),
    profile: hrefs.profile,
    message: () => `/dev/call/${lang}/messages`,
  });

  return (
    <CallShell supabase={supabase} venue={venue} lang={lang} callId={id}>
      <div className="flex min-h-dvh flex-col">
        <OverviewHeader call={call} lang={lang} pending={gig.pending} current="communication" />
        <div className="mx-auto w-full max-w-3xl px-inset-lg py-lg">
          <CommunicationLive
            copy={venueGigCopy(lang)}
            lang={lang}
            acts={gig.acts}
            poster={gig.poster}
            posterAddedBy={gig.posterAddedBy}
            perAct={gig.posterPerAct}
            venueOnly={gig.postersVenueOnly}
            callId={id}
            actApplications={actApplications}
          />
        </div>
      </div>
    </CallShell>
  );
}
