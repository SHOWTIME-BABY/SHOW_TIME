import "server-only";
import Link from "next/link";
import { EyeIcon, PencilIcon } from "lucide-react";
import { format } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { applicantsCopy } from "@/i18n/app/applicants";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { Button } from "@/components/ui/button";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { CallsRail } from "@/components/venue-app/calls-rail";
import { CallPageHeader } from "@/components/venue-app/call-page-header";
import { readRail, type VenueCallHeader } from "../../../booking-data";
import { appHrefs, venueShellHrefs } from "../../../session";
import { venueLine, venuePhotoUrl, type VenueRow } from "../../../venue-data";

/** The venue app frame around a real Call's page: compact sidebar, the venue's Calls, the shell. */
export async function CallShell({ supabase, venue, lang, callId, children }: { supabase: SupabaseClient; venue: VenueRow; lang: Locale; callId: string; children: React.ReactNode }) {
  const hrefs = appHrefs(lang);
  const rail = await readRail(supabase, venue.id, lang, hrefs.callOverview, format(new Date(), "yyyy-MM-dd"));
  return (
    <VenueAppShell
      copy={venueAppCopy(lang).shell}
      active="calendar"
      compact
      rail={<CallsRail copy={applicantsCopy(lang).rail} calls={rail} activeId={callId} newCallHref={hrefs.postCall} />}
      venue={{ name: venue.name, details: venueLine(venue, venueOnboardingCopy(lang), true), coverSrc: venue.photos[0] ? venuePhotoUrl(supabase, venue.photos[0]) : undefined }}
      hrefs={venueShellHrefs(lang)}
    >
      {children}
    </VenueAppShell>
  );
}

/** The header of the Overview and Communication tabs: the Call, its tabs, Preview as an act and Edit Call. */
export function OverviewHeader({ call, lang, pending, current = "overview" }: { call: VenueCallHeader; lang: Locale; pending: number; current?: "overview" | "communication" }) {
  const hrefs = appHrefs(lang);
  const a = applicantsCopy(lang);
  const preview = venueGigCopy(lang).preview;
  return (
    <>
      <CallPageHeader
        lang={lang}
        title={call.title}
        status={call.status}
        subtitle={call.subtitle}
        current={current}
        back={{ href: hrefs.calendar, label: venueAppCopy(lang).shell.nav.calendar }}
        copy={a.tabs}
        // Messages aren't on real data yet: the tab opens the sample screen.
        tabs={{ overview: { href: hrefs.callOverview(call.id) }, communication: { href: hrefs.communication(call.id) }, applicants: { href: hrefs.applicants(call.id), count: pending }, messages: { href: `/dev/call/${lang}/messages` } }}
        actions={
          <>
            <Button variant="ghost" asChild>
              <Link href={hrefs.call(call.id)}>
                <EyeIcon aria-hidden />
                {preview}
              </Link>
            </Button>
            {call.status === "cancelled" ? null : (
              <Button variant="outline" asChild>
                <Link href={hrefs.editCall(call.id)}>
                  <PencilIcon aria-hidden />
                  {a.header.edit}
                </Link>
              </Button>
            )}
          </>
        }
      />
    </>
  );
}

/** Phones: the header's actions, as links at the end (Wonder: Venue Mobile Gig Page). */
export function PhoneActions({ call, lang }: { call: VenueCallHeader; lang: Locale }) {
  const hrefs = appHrefs(lang);
  return (
    <p className="flex gap-md px-inset-md pb-lg text-label md:hidden">
      <Link href={hrefs.call(call.id)} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
        {venueGigCopy(lang).preview}
      </Link>
      {call.status === "cancelled" ? null : (
        <Link href={hrefs.editCall(call.id)} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
          {applicantsCopy(lang).header.edit}
        </Link>
      )}
    </p>
  );
}
