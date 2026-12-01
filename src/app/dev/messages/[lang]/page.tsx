import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { notificationsCopy } from "@/i18n/app/notifications";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { VenueNotifications } from "@/components/notifications/venue-notifications";
import { GigMessages } from "@/components/venue-gig/gig-messages";
import { sampleVenueInbox } from "@/app/dev/fixtures/venue-gig";
import { sampleVenueGroupChat } from "@/app/dev/fixtures/group-chat";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { sampleVenueNotifications } from "@/app/dev/fixtures/notifications";

// The venue's Messages section: every Call's conversations in one list, newest first, each row
// with its night (review 29 Nov 2026; Wonder: Venue Mobile Messages, without its turn groups).
// Open http://localhost:3000/dev/messages/en (or /fr), at phone size for the mobile screens.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function VenueMessagesPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // the notifications' "2h ago" is read per request.
  const shell = venueAppCopy(lang).shell;

  return (
    <VenueAppShell
      copy={shell}
      active="inbox"
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 9, inbox: 3 }}
      bell={<VenueNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleVenueNotifications(lang, new Date(), `/dev/applicants/${lang}`)} now={new Date().toISOString()} settingsHref={`/dev/settings/${lang}#settings-notifications`} />}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <div className="flex min-h-0 flex-1 flex-col lg:h-dvh">
        <GigMessages
          copy={venueGigCopy(lang)}
          lang={lang}
          title={shell.nav.inbox}
          threads={sampleVenueInbox(lang, "/dev")}
          noMessages={[]}
          moreInApplicants={0}
          group={sampleVenueGroupChat(lang)}
          groupCopy={groupChatCopy(lang)}
        />
      </div>
    </VenueAppShell>
  );
}
