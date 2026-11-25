"use client";

import { useState } from "react";
import Link from "next/link";
import { Tabs as TabsPrimitive } from "radix-ui";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Button } from "@/components/ui/button";
import { ApplicationRow } from "@/components/showtime/application-row";
import { closeDay, countLine, fill, shortDate, subtitle } from "./format";
import { ConfirmSideDialog } from "./confirm-side-dialog";
import type { ArtistApplication } from "./types";

type Tab = "active" | "confirmed" | "closed" | "droppedOut";

type MyApplicationsProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  applications: ArtistApplication[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  /** Call pages live at `${callBase}/${id}`, conversations at `${inbox}/${applicationId}`; the Calls feed. */
  hrefs: { callBase: string; calls: string; inbox: string; gigBase?: string };
};

// The artist's Applications (benchmark artists.md §4: LinkedIn job tracker, Alan orders; no Wonder
// screen yet). Tabs with counts: Active (pending + shortlisted), Confirmed, Closed (not selected +
// withdrawn), and Dropped out, which only appears once the act has dropped out of a gig (decision
// 25 Nov 2026). Active splits like the Inbox into "Waiting on you" (a slot the venue already
// offered first) and "Waiting on the venue". Only a shortlisted application the artist hasn't
// confirmed has buttons: Confirm availability opens a dialog with the terms; if the venue already
// offered the slot, the act joins the bill.
export function MyApplications({ copy, lang, today, hrefs, ...props }: MyApplicationsProps) {
  const t = copy.applications;
  const [applications, setApplications] = useState(props.applications);
  const [tab, setTab] = useState<Tab>("active");
  const [confirming, setConfirming] = useState<ArtistApplication | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const byDate = (a: ArtistApplication, b: ArtistApplication) => a.call.date.localeCompare(b.call.date);
  const yourMove = (a: ArtistApplication) => a.status === "retained" && !a.artistConfirmed;
  const active = applications.filter((a) => a.status === "pending" || a.status === "retained");
  const confirmed = applications.filter((a) => a.status === "accepted");
  const newestFirst = (a: ArtistApplication, b: ArtistApplication) => (b.decidedOn ?? "").localeCompare(a.decidedOn ?? "");
  const closed = applications.filter((a) => a.status === "declined" || a.status === "withdrawn").sort(newestFirst);
  const droppedOut = applications.filter((a) => a.status === "dropped_out").sort(newestFirst);
  // An offered slot is one tap from the bill, so it comes before a plain shortlist.
  const offeredFirst = (a: ArtistApplication, b: ArtistApplication) => Number(b.venueConfirmed) - Number(a.venueConfirmed) || byDate(a, b);

  const groups: Record<Tab, { heading?: string; items: ArtistApplication[] }[]> = {
    active: [
      { heading: t.groups.yourMove, items: active.filter(yourMove).sort(offeredFirst) },
      { heading: t.groups.theirMove, items: active.filter((a) => !yourMove(a)).sort(byDate) },
    ],
    confirmed: [
      { heading: t.groups.upcoming, items: confirmed.filter((a) => a.call.date >= today).sort(byDate) },
      { heading: t.groups.played, items: confirmed.filter((a) => a.call.date < today).sort((a, b) => byDate(b, a)) },
    ],
    closed: [{ items: closed }],
    droppedOut: [{ items: droppedOut }],
  };
  const counts: Record<Tab, number> = { active: active.length, confirmed: confirmed.length, closed: closed.length, droppedOut: droppedOut.length };
  const tabs = (Object.keys(counts) as Tab[]).filter((key) => key !== "droppedOut" || counts.droppedOut > 0);

  function note(a: ArtistApplication) {
    const venue = a.call.venue.name;
    if (a.status === "pending") {
      const last = closeDay(a.call);
      const applied = shortDate(a.appliedOn, lang);
      return last && last >= today ? fill(t.appliedCloses, { applied, close: shortDate(last, lang) }) : fill(t.applied, { applied });
    }
    if (a.status === "retained") return a.artistConfirmed ? fill(t.youConfirmed, { venue }) : undefined;
    if (a.status === "accepted") return a.call.date >= today ? countLine(a.call, copy.feed) : undefined;
    if (a.decidedOn) return fill(a.status === "declined" ? t.declined : a.status === "dropped_out" ? t.droppedOut : t.withdrawn, { date: shortDate(a.decidedOn, lang) });
    return undefined;
  }

  function confirm(a: ArtistApplication) {
    const joins = a.venueConfirmed;
    // Joining puts the act on the bill, so the count line counts it (the server will return it in lineup).
    const join = (x: ArtistApplication): ArtistApplication => ({ ...x, status: "accepted", decidedOn: today, call: { ...x.call, lineup: [...x.call.lineup, { name: "", meta: "" }] } });
    setApplications((list) => list.map((x) => (x.id !== a.id ? x : joins ? join({ ...x, artistConfirmed: true }) : { ...x, artistConfirmed: true })));
    setDone(fill(joins ? t.done.joined : t.done.waiting, { venue: a.call.venue.name }));
    setConfirming(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-lg px-inset-md py-inset-md md:px-inset-lg md:py-xl">
      <h1 className="text-display-sm font-title">{t.title}</h1>

      <TabsPrimitive.Root value={tab} onValueChange={(value) => setTab(value as Tab)} className="flex flex-col gap-lg">
        <TabsPrimitive.List aria-label={t.tabsLabel} className="-mx-inset-md flex gap-2 overflow-x-auto px-inset-md [scrollbar-width:none] md:mx-0 md:px-0">
          {tabs.map((key) => (
            <TabsPrimitive.Trigger
              key={key}
              value={key}
              className="flex h-9 flex-none items-center gap-2 rounded-full border px-4 text-label font-title whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=active]:border-foreground data-[state=active]:bg-secondary data-[state=active]:text-foreground"
            >
              {t.tabs[key]}
              <span className="text-caption text-muted-foreground tabular-nums">{counts[key]}</span>
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>

        <p role="status" className={done ? "rounded-card border border-status-application-accepted/40 px-4 py-3 text-label text-status-application-accepted" : "sr-only"}>
          {done}
        </p>

        {tabs.map((key) => (
          <TabsPrimitive.Content key={key} value={key} className="flex flex-col gap-lg outline-none">
            {counts[key] === 0 ? (
              <div className="flex flex-col items-center gap-md py-xl text-center">
                <p className="max-w-80 text-body text-muted-foreground">{t.empty[key]}</p>
                {key === "active" ? (
                  <Button asChild variant="outline">
                    <Link href={hrefs.calls}>{t.browse}</Link>
                  </Button>
                ) : null}
              </div>
            ) : (
              groups[key]
                .filter((group) => group.items.length)
                .map((group, i) => (
                  <section key={group.heading ?? i} aria-label={group.heading} className="flex flex-col gap-sm">
                    {group.heading ? (
                      <h2 className="flex justify-between text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">
                        {group.heading}
                        <span className={group.heading === t.groups.yourMove ? "text-primary" : undefined}>{group.items.length}</span>
                      </h2>
                    ) : null}
                    <ul className="flex flex-col gap-1">
                      {group.items.map((a) => {
                        const venue = a.call.venue.name;
                        const mine = yourMove(a);
                        return (
                          <li key={a.id}>
                            <ApplicationRow
                              lang={lang}
                              href={a.status === "accepted" && hrefs.gigBase ? `${hrefs.gigBase}/${a.id}` : `${hrefs.callBase}/${a.call.id}`}
                              application={{
                                venueName: venue,
                                coverSrc: a.call.venue.coverSrc,
                                when: `${shortDate(a.call.date, lang)} · ${a.call.doors} · ${subtitle(a.call)}`,
                                status: a.status,
                                note: note(a),
                                nextStep: mine ? fill(a.venueConfirmed ? t.offered : t.shortlisted, { venue }) : undefined,
                              }}
                              actions={
                                mine ? (
                                  <>
                                    <Button size="sm" onClick={() => setConfirming(a)}>
                                      {t.confirm}
                                    </Button>
                                    <Button asChild size="sm" variant="outline">
                                      <Link href={`${hrefs.inbox}/${a.id}`}>{t.message}</Link>
                                    </Button>
                                  </>
                                ) : undefined
                              }
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))
            )}
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>

      {confirming ? <ConfirmSideDialog copy={copy} lang={lang} application={confirming} onOpenChange={(open) => !open && setConfirming(null)} onConfirm={() => confirm(confirming)} /> : null}
    </div>
  );
}
