import Link from "next/link";
import { EyeIcon, PencilIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { applicantsCopy } from "@/i18n/app/applicants";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { notificationsCopy } from "@/i18n/app/notifications";
import { Button } from "@/components/ui/button";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { CallsRail } from "@/components/venue-app/calls-rail";
import { CallPageHeader, type CallTab } from "@/components/venue-app/call-page-header";
import { VenueNotifications } from "@/components/notifications/venue-notifications";
import { sampleCall, sampleRail } from "@/app/dev/fixtures/applicants";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { sampleVenueNotifications } from "@/app/dev/fixtures/notifications";

// The venue app frame around a Call's page (Overview, Messages) in the dev previews: compact
// sidebar, the Calls rail, and the Call's header with its tabs.
export function CallFrame({ lang, current, children }: { lang: Locale; current: CallTab; children: React.ReactNode }) {
  const a = applicantsCopy(lang);
  const call = sampleCall(lang);
  return (
    <VenueAppShell
      copy={venueAppCopy(lang).shell}
      active="calendar"
      compact
      rail={<CallsRail copy={a.rail} calls={sampleRail(lang)} activeId="indie-15" newCallHref={`/dev/post-call/${lang}`} />}
      venue={{ name: "La Dame de Canton", details: lang === "fr" ? "Paris 13e · jauge 250" : "Paris 13e · 250 cap.", coverSrc: "/photos/at-the-mic.jpg" }}
      counts={{ applicants: 9, inbox: 2 }}
      bell={<VenueNotifications copy={notificationsCopy(lang)} lang={lang} notifications={sampleVenueNotifications(lang, new Date(), `/dev/applicants/${lang}`)} now={new Date().toISOString()} settingsHref={`/dev/settings/${lang}#settings-notifications`} />}
      waiting={{ copy: venueAppCopy(lang).waiting, items: sampleWaiting(lang, `/dev/applicants/${lang}`), notificationsHref: "#" }}
      hrefs={{ calendar: `/dev/calendar/${lang}`, applicants: `/dev/applicants/${lang}`, inbox: `/dev/messages/${lang}`, profile: `/dev/venue-profile/${lang}`, settings: `/dev/settings/${lang}` }}
    >
      <div className="flex min-h-dvh flex-col">
        <CallPageHeader
          lang={lang}
          title={call.title}
          status="partially_filled"
          subtitle={call.subtitle}
          current={current}
          back={{ href: `/dev/calendar/${lang}`, label: venueAppCopy(lang).shell.nav.calendar }}
          copy={a.tabs}
          tabs={{ overview: { href: `/dev/call/${lang}` }, applicants: { href: `/dev/applicants/${lang}`, count: 9 }, messages: { href: `/dev/call/${lang}/messages`, count: 2 } }}
          actions={
            <>
              <Button variant="ghost" asChild>
                <Link href={`/dev/artist/${lang}/call/indie-15`}>
                  <EyeIcon aria-hidden />
                  {venueGigCopy(lang).preview}
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/dev/post-call/${lang}`}>
                  <PencilIcon aria-hidden />
                  {a.header.edit}
                </Link>
              </Button>
            </>
          }
        />
        {children}
        {current === "overview" ? (
          // Phones: the header's actions, as links at the end (Wonder: Venue Mobile Gig Page).
          <p className="flex gap-md px-inset-md pb-lg text-label md:hidden">
            <Link href={`/dev/artist/${lang}/call/indie-15`} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {venueGigCopy(lang).preview}
            </Link>
            <Link href={`/dev/post-call/${lang}`} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {a.header.edit}
            </Link>
          </p>
        ) : null}
      </div>
    </VenueAppShell>
  );
}
