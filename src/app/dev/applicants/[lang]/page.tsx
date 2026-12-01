import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { applicantsCopy } from "@/i18n/app/applicants";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { VenueNotifications } from "@/components/notifications/venue-notifications";
import { notificationsCopy } from "@/i18n/app/notifications";
import { sampleVenueNotifications } from "@/app/dev/fixtures/notifications";
import { CallsRail } from "@/components/venue-app/calls-rail";
import { ReviewApplicants } from "@/components/applicants/review-applicants";
import { sampleApplications, sampleCall, sampleRail } from "@/app/dev/fixtures/applicants";

// A Call's Applicants tab inside the venue app frame, with sample applications and nothing saved
// (no sign-in yet). Open http://localhost:3000/dev/applicants/en (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ApplicantsPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "now" is read per request, for "applied 2 h ago".
  const now = new Date();
  const shell = venueAppCopy(lang).shell;
  const copy = applicantsCopy(lang);

  return (
    <VenueAppShell
      copy={shell}
      active="applicants"
      compact
      rail={<CallsRail copy={copy.rail} calls={sampleRail(lang)} activeId="indie-15" newCallHref={`/dev/post-call/${lang}`} />}
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 12, inbox: 2 }}
      bell={<VenueNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleVenueNotifications(lang, new Date(), `/dev/applicants/${lang}`)} now={new Date().toISOString()} settingsHref={`/dev/settings/${lang}#settings-notifications`} />}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: "#", inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <ReviewApplicants
        copy={copy}
        lang={lang}
        call={sampleCall(lang)}
        applications={sampleApplications(lang, now)}
        now={now.toISOString()}
        hrefs={{ overview: `/dev/call/${lang}`, messages: `/dev/call/${lang}/messages`, edit: `/dev/post-call/${lang}` }}
        unreadMessages={2}
      />
    </VenueAppShell>
  );
}
