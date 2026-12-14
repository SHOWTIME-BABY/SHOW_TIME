import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { UUID } from "../../../../validate";
import { readVenueCall } from "../../../../booking-data";
import { readCallMessages } from "../../../../messages-data";
import { appHrefs } from "../../../../session";
import { signedInVenue } from "../../venue-frame";
import { CallShell, OverviewHeader } from "../call-frame";
import { CallMessagesLive } from "./call-messages-live";

// A Call's Messages tab for its venue, on real data in the TEST project (sprint 5): a private
// conversation per act (applied, shortlisted, on the lineup, dropped out), the applicants it hasn't
// written to yet as photos to tap, and the night's group chat with every act on the bill (the
// venue's first message opens it). Messages and Confirm are saved; Seen and unread come from the
// database. ?application=<id> opens that act's conversation, empty if nobody wrote yet.
// Open http://localhost:3000/dev/app/fr/calendar/<Call id>/messages, signed in as the venue.
export const instant = false;

export default async function CallMessagesPage({ params, searchParams }: { params: Promise<{ lang: string; id: string }>; searchParams: Promise<{ application?: string }> }) {
  const { lang, id } = await params;
  const { application } = await searchParams;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  const { supabase, venue } = await signedInVenue(lang);
  const call = await readVenueCall(supabase, venue.id, id, lang);
  if (!call) notFound();
  const hrefs = appHrefs(lang);
  const today = format(new Date(), "yyyy-MM-dd");
  const messages = await readCallMessages(
    supabase,
    call,
    venue.user_id,
    lang,
    today,
    { applicants: hrefs.applicants(id), write: (applicationId) => hrefs.callMessages(id, applicationId) },
    typeof application === "string" && UUID.test(application) ? application : undefined,
  );
  const { count: pending } = await supabase.from("applications").select("id", { count: "exact", head: true }).eq("availability_id", id).eq("status", "pending");
  const unread = messages.threads.filter((t) => t.unread).length + (messages.group.unread ? 1 : 0);

  return (
    <CallShell supabase={supabase} venue={venue} lang={lang} callId={id}>
      <div className="flex min-h-dvh flex-col md:h-dvh">
        <OverviewHeader call={call} lang={lang} pending={pending ?? 0} unread={unread} current="messages" />
        <CallMessagesLive
          // When what's saved changes (a Confirm, another thread opened), the screen starts again from it.
          key={[messages.selectedId, ...messages.threads.map((t) => `${t.id}:${t.status}:${t.canConfirm}:${t.messages.length}`), messages.group.items.length].join("|")}
          callId={id}
          actConfirmed={messages.actConfirmed}
          copy={venueGigCopy(lang)}
          lang={lang}
          threads={messages.threads}
          noMessages={messages.noMessages}
          moreInApplicants={messages.moreInApplicants}
          applicantsHref={hrefs.applicants(id)}
          selectedId={messages.selectedId}
          group={messages.group}
          groupCopy={groupChatCopy(lang)}
        />
      </div>
    </CallShell>
  );
}
