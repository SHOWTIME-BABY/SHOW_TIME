import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { GigMessages } from "@/components/venue-gig/gig-messages";
import { sampleVenueThreads } from "@/app/dev/fixtures/venue-gig";
import { sampleVenueGroupChat } from "@/app/dev/fixtures/group-chat";
import { CallFrame } from "../call-frame";

// A Call's Messages tab inside the venue app frame, with sample conversations and nothing sent
// (no sign-in yet). Open http://localhost:3000/dev/call/en/messages (or /fr); ?group=new shows the
// group chat before the venue started it.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function CallMessagesPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ group?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  const { group } = await searchParams;
  if (!hasLocale(lang)) notFound();
  await connection();

  return (
    <CallFrame lang={lang} current="messages">
      <GigMessages
        copy={venueGigCopy(lang)}
        lang={lang}
        threads={sampleVenueThreads(lang, `/dev`)}
        noMessages={[
          { name: "Mira Sol", href: `/dev/applicants/${lang}` },
          { name: "Rue Oberkampf", href: `/dev/applicants/${lang}` },
        ]}
        moreInApplicants={4}
        applicantsHref={`/dev/applicants/${lang}`}
        group={sampleVenueGroupChat(lang, group !== "new")}
        groupCopy={groupChatCopy(lang)}
      />
    </CallFrame>
  );
}
