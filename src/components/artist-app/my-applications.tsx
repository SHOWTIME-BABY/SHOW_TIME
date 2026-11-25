"use client";

import { useState } from "react";
import Link from "next/link";
import { ClockIcon, EuroIcon, MicIcon, UsersIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ApplicationRow } from "@/components/showtime/application-row";
import { closeDay, countLine, fill, payAmount, shortDate, subtitle } from "./format";
import type { ArtistApplication } from "./types";

type Tab = "active" | "confirmed" | "closed";

type MyApplicationsProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  applications: ArtistApplication[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  /** Call pages live at `${callBase}/${id}`; the Calls feed and the inbox. */
  hrefs: { callBase: string; calls: string; inbox: string };
};

// The artist's Applications (benchmark artists.md §4: LinkedIn job tracker, Alan orders; no Wonder
// screen yet). Three tabs with counts: Active (pending + shortlisted), Confirmed, Closed (not
// selected + withdrawn). Active splits like the Inbox into "Waiting on you" and "Waiting on the
// venue". Only a shortlisted application the artist hasn't confirmed has buttons: Confirm my side
// opens a dialog with the terms; if the venue already offered the slot, the act joins the bill.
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
  const closed = applications
    .filter((a) => a.status === "declined" || a.status === "withdrawn")
    .sort((a, b) => (b.decidedOn ?? "").localeCompare(a.decidedOn ?? ""));

  const groups: Record<Tab, { heading?: string; items: ArtistApplication[] }[]> = {
    active: [
      { heading: t.groups.yourMove, items: active.filter(yourMove).sort(byDate) },
      { heading: t.groups.theirMove, items: active.filter((a) => !yourMove(a)).sort(byDate) },
    ],
    confirmed: [
      { heading: t.groups.upcoming, items: confirmed.filter((a) => a.call.date >= today).sort(byDate) },
      { heading: t.groups.played, items: confirmed.filter((a) => a.call.date < today).sort((a, b) => byDate(b, a)) },
    ],
    closed: [{ items: closed }],
  };
  const counts: Record<Tab, number> = { active: active.length, confirmed: confirmed.length, closed: closed.length };

  function note(a: ArtistApplication) {
    const venue = a.call.venue.name;
    if (a.status === "pending") {
      const last = closeDay(a.call);
      const applied = shortDate(a.appliedOn, lang);
      return last && last >= today ? fill(t.appliedCloses, { applied, close: shortDate(last, lang) }) : fill(t.applied, { applied });
    }
    if (a.status === "retained") return a.artistConfirmed ? fill(t.youConfirmed, { venue }) : undefined;
    if (a.status === "accepted") return a.call.date >= today ? countLine(a.call, copy.feed) : undefined;
    if (a.decidedOn) return fill(a.status === "declined" ? t.declined : t.withdrawn, { date: shortDate(a.decidedOn, lang) });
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
          {(Object.keys(counts) as Tab[]).map((key) => (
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

        {(Object.keys(counts) as Tab[]).map((key) => (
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
                              href={`${hrefs.callBase}/${a.call.id}`}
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
                                      <Link href={hrefs.inbox}>{t.message}</Link>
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

// "Confirm my side": what the act agrees to, and what happens next (joins now, or once the venue
// confirms too). Mirrors the venue's Confirm an act dialog, smaller.
function ConfirmSideDialog({ copy, lang, application, onOpenChange, onConfirm }: { copy: ArtistAppCopy; lang: Locale; application: ArtistApplication; onOpenChange: (open: boolean) => void; onConfirm: () => void }) {
  const t = copy.applications.dialog;
  const call = application.call;
  const venue = call.venue.name;
  const pay = payAmount(call, lang);
  const performing =
    application.performingAs === "individual"
      ? copy.apply.solo
      : application.performingAs === "partial"
        ? `${copy.apply.partial} · ${application.people}`
        : fill(copy.apply.band, { n: application.people });
  const terms = [
    { icon: ClockIcon, text: [call.setLengthMinutes ? fill(t.set, { n: call.setLengthMinutes }) : null, call.loadIn ? fill(t.loadIn, { time: call.loadIn }) : null, fill(t.doors, { time: call.doors })].filter(Boolean).join(" · ") },
    { icon: EuroIcon, text: pay ? `${copy.feed.payTypes[call.payType]} · ${pay}` : copy.feed.payTypes[call.payType] },
    { icon: UsersIcon, text: performing },
    ...(call.perks.length ? [{ icon: MicIcon, text: call.perks.join(" · ") }] : []),
  ];

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="gap-lg sm:max-w-110">
        <div className="flex flex-col gap-2">
          <DialogTitle className="text-title-md font-title">{fill(t.title, { venue })}</DialogTitle>
          <DialogDescription className="text-label text-muted-foreground">
            {shortDate(call.date, lang)} · {subtitle(call)}
          </DialogDescription>
        </div>
        <ul className="flex flex-col gap-2 rounded-card bg-card p-3">
          {terms.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-2 text-label">
              <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {text}
            </li>
          ))}
        </ul>
        <p className="text-label text-muted-foreground">{fill(application.venueConfirmed ? t.joinsNow : t.waits, { venue })}</p>
        <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button variant="ghost">{t.cancel}</Button>
          </DialogClose>
          <Button onClick={onConfirm}>{t.confirm}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
