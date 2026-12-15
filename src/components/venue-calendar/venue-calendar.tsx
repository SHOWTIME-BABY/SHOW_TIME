"use client";

import { useState } from "react";
import Link from "next/link";
import { addMonths, differenceInCalendarDays, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HourglassIcon,
  InboxIcon,
  MegaphoneIcon,
  MessageCircleIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  UserPlusIcon,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { VenueCalendarCopy } from "@/i18n/app/venue-calendar";
import { plural } from "@/i18n/app/venue-app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Avatar } from "@/components/showtime/avatar";
import { BookingCalendar } from "@/components/showtime/booking-calendar";
import { CancelCallDialog } from "@/components/showtime/cancel-call-dialog";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { EmptyState } from "@/components/showtime/empty-state";
import { GroupHeading } from "@/components/showtime/group-heading";
import { LineupSlots } from "@/components/showtime/lineup-slots";
import { SectionHeading } from "@/components/showtime/section-heading";
import { StatusBadge } from "@/components/showtime/status-badge";
import { cn } from "@/lib/utils";
import { awaitingArtists, confirmedCount, type VenueCall } from "./types";

type VenueCalendarProps = {
  copy: VenueCalendarCopy;
  lang: Locale;
  calls: VenueCall[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  hrefs: { postCall: string; applicants: string; message: string };
  /** The day to open on ("YYYY-MM-DD"), e.g. the night just posted. Default: the next Call. */
  initialDate?: string;
  /** Cancels a Call (List → More → Cancel this night, through CancelCallDialog); resolves false when it couldn't. Omitted: the item does nothing. */
  onCancel?: (call: VenueCall) => Promise<boolean>;
  /** The day's title and « Voir le concert » open its Overview (review round 2026-12-15-1, decided). Off only to show the round's "before". */
  openNight?: boolean;
};

type View = "month" | "list";
type ListTab = "upcoming" | "past" | "cancelled";
type ListFilter = "all" | "needActs" | "complete";

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
const isComplete = (call: VenueCall) => call.status === "filled" || confirmedCount(call) >= call.total;

// The venue's landing page (decision 21 Nov 2026: no separate Home). Wonder: Venue Desktop
// Calendar, Venue Desktop Calendar List, Venue Calendar Month; benchmark venues.md §3: HoneyBook
// fill styles + legend, 7shifts amber open shifts, Jobber day counters, Buffer's Month / List
// switch. Three counters say what needs the venue, the month shows the Calls with the selected
// day's Call beside it, and the List view splits Upcoming / Past / Cancelled. Cancelled Calls only
// appear in the List (decision 18 Nov 2026).
export function VenueCalendar({ copy, lang, calls, today, hrefs, onCancel, initialDate, openNight = true }: VenueCalendarProps) {
  const t = copy;
  const dateLocale = lang === "fr" ? fr : enGB;
  const [view, setView] = useState<View>("month");
  const firstUpcoming = calls.filter((c) => c.date >= today && c.status !== "cancelled").sort((a, b) => a.date.localeCompare(b.date))[0];
  const [selected, setSelected] = useState(initialDate ?? firstUpcoming?.date ?? today);
  const [month, setMonth] = useState((initialDate ?? today).slice(0, 7));

  const live = calls.filter((c) => c.status !== "cancelled");
  const upcoming = live.filter((c) => c.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const monthLabel = format(parseISO(`${month}-01`), "MMMM yyyy", { locale: dateLocale });
  const goMonth = (delta: number) => setMonth(format(addMonths(parseISO(`${month}-01`), delta), "yyyy-MM"));

  return (
    <div className="flex w-full flex-col gap-lg px-inset-md py-inset-md lg:px-inset-lg lg:py-lg">
      <header className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-md">
          <h1 className="text-display-sm font-title">{t.title}</h1>
          {view === "month" ? (
            <div className="flex items-center gap-2 max-md:order-last max-md:w-full">
              <Button variant="outline" size="icon" aria-label={t.previousMonth} onClick={() => goMonth(-1)} className="rounded-full">
                <ChevronLeftIcon aria-hidden />
              </Button>
              <Button variant="outline" size="icon" aria-label={t.nextMonth} onClick={() => goMonth(1)} className="rounded-full">
                <ChevronRightIcon aria-hidden />
              </Button>
              <p aria-live="polite" className="text-title-sm font-title capitalize">
                {monthLabel}
              </p>
              <Button variant="ghost" size="sm" onClick={() => setMonth(today.slice(0, 7))} disabled={month === today.slice(0, 7)}>
                {t.today}
              </Button>
            </div>
          ) : null}
        </div>
        <div className="flex items-center gap-sm">
          <ToggleGroup type="single" variant="outline" value={view} onValueChange={(value) => value && setView(value as View)} aria-label={t.view.label}>
            <ToggleGroupItem value="month">{t.view.month}</ToggleGroupItem>
            <ToggleGroupItem value="list">{t.view.list}</ToggleGroupItem>
          </ToggleGroup>
          <Button asChild>
            <Link href={hrefs.postCall}>
              <PlusIcon aria-hidden />
              <span className="max-sm:sr-only">{t.postCall}</span>
            </Link>
          </Button>
        </div>
      </header>

      <Stats copy={t} lang={lang} calls={upcoming} hrefs={hrefs} onSeeOpen={() => setView("list")} onPhones={view === "list"} />

      {view === "month" ? (
        <div className="grid items-start gap-lg lg:grid-cols-[minmax(0,1fr)_20rem]">
          <BookingCalendar
            copy={t.calendar}
            lang={lang}
            calls={live.map((c) => ({ id: c.id, date: c.date, title: c.title, doors: c.doors, status: c.status, confirmed: confirmedCount(c), total: c.total, newApplications: c.newApplications }))}
            month={month}
            today={today}
            selected={selected}
            onSelect={setSelected}
          />
          <div className="flex flex-col gap-md">
            <DayPanel copy={t} lang={lang} date={selected} today={today} call={live.find((c) => c.date === selected)} hrefs={hrefs} openNight={openNight} />
            <NextGig copy={t} lang={lang} calls={upcoming} today={today} hrefs={hrefs} />
          </div>
        </div>
      ) : (
        <CallList copy={t} lang={lang} calls={calls} today={today} onCancel={onCancel} />
      )}
    </div>
  );
}

function Stats({ copy: t, lang, calls, hrefs, onSeeOpen, onPhones }: { copy: VenueCalendarCopy; lang: Locale; calls: VenueCall[]; hrefs: VenueCalendarProps["hrefs"]; onSeeOpen: () => void; onPhones?: boolean }) {
  const withNew = calls.filter((c) => c.newApplications > 0);
  const toReview = withNew.reduce((n, c) => n + c.newApplications, 0);
  const open = calls.filter((c) => !isComplete(c));
  const waiting = calls.reduce((n, c) => n + awaitingArtists(c), 0);
  const next = open[0];
  const nextDay = next ? format(parseISO(next.date), "EEE d MMM", { locale: lang === "fr" ? fr : enGB }) : "";
  return (
    // Phones: only in the List, as three compact counts (Wonder: Venue Mobile List); the month goes
    // straight to the grid (Venue Calendar Month).
    <ul className={cn("grid grid-cols-3 gap-sm", !onPhones && "max-md:hidden")}>
      <Stat icon={InboxIcon} value={toReview} label={plural(t.stats.toReview, toReview)} detail={plural(t.stats.toReviewDetail, withNew.length, { calls: withNew.length })} action={<Link href={hrefs.applicants}>{t.stats.review}</Link>} />
      <Stat
        icon={MegaphoneIcon}
        value={open.length}
        label={plural(t.stats.open, open.length)}
        detail={next ? fill(t.stats.openDetail, { date: nextDay, confirmed: confirmedCount(next), total: next.total }) : t.stats.openNone}
        action={
          <button type="button" onClick={onSeeOpen}>
            {t.stats.seeAll}
          </button>
        }
      />
      <Stat icon={HourglassIcon} value={waiting} label={plural(t.stats.waiting, waiting)} detail={t.stats.waitingDetail} action={<Link href={hrefs.applicants}>{t.stats.seeThem}</Link>} />
    </ul>
  );
}

function Stat({ icon: Icon, value, label, detail, action }: { icon: LucideIcon; value: number; label: string; detail: string; action: React.ReactNode }) {
  return (
    <li className="flex items-center gap-sm rounded-card border bg-card p-inset-md max-md:px-3 max-md:py-2.5">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground max-md:hidden">
        <Icon className="size-4.5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-baseline gap-2 max-md:flex-col max-md:gap-0">
          <span className="text-title-md font-title tabular-nums max-md:text-body">{value}</span>
          <span className="text-body max-md:text-caption max-md:leading-tight">{label}</span>
        </span>
        <span className="text-label text-muted-foreground max-md:hidden">{detail}</span>
      </span>
      {value > 0 ? <span className="shrink-0 text-label font-title text-primary max-md:hidden [&>*]:outline-none [&>*:focus-visible]:underline [&>*:hover]:underline">{action}</span> : null}
    </li>
  );
}

function DayPanel({ copy: t, lang, date, today, call, hrefs, openNight = false }: { copy: VenueCalendarCopy; lang: Locale; date: string; today: string; call?: VenueCall; hrefs: VenueCalendarProps["hrefs"]; openNight?: boolean }) {
  const dateLocale = lang === "fr" ? fr : enGB;
  const longDay = format(parseISO(date), "EEEE d MMMM", { locale: dateLocale });
  if (!call) {
    return (
      <section aria-label={longDay} className="flex flex-col items-start gap-sm rounded-card border bg-card p-inset-md">
        <h2 className="text-title-sm font-title first-letter:uppercase">{longDay}</h2>
        <EmptyState size="inline" className="py-0">
          {fill(date < today ? t.day.emptyPast : t.day.empty, { date: format(parseISO(date), "EEE d MMM", { locale: dateLocale }) })}
        </EmptyState>
        {date >= today ? (
          <Button asChild variant="outline">
            <Link href={`${hrefs.postCall}?date=${date}`}>
              <PlusIcon aria-hidden />
              {t.day.postOnDay}
            </Link>
          </Button>
        ) : null}
      </section>
    );
  }
  const confirmed = confirmedCount(call);
  const open = Math.max(call.total - call.lineup.length, 0);
  return (
    <section aria-labelledby={`day-${call.id}`} className="flex flex-col gap-md rounded-card border bg-card p-inset-md">
      <div className="flex items-start justify-between gap-sm">
        <div className="flex flex-col gap-0.5">
          <h2 id={`day-${call.id}`} className="text-title-md font-title">
            {openNight ? (
              <Link href={call.hrefs.lineup} className="hover:underline">
                {call.title}
              </Link>
            ) : (
              call.title
            )}
          </h2>
          <p className="text-label text-muted-foreground first-letter:uppercase">
            {[longDay, call.loadIn ? fill(t.day.loadIn, { time: call.loadIn }) : null].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Button asChild variant="outline" size="icon" className="shrink-0 rounded-full">
          <Link href={call.hrefs.edit} aria-label={fill(t.day.edit, { title: call.title })}>
            <PencilIcon aria-hidden />
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-sm gap-y-2 text-label text-muted-foreground">
        <StatusBadge group="availability" status={call.status} lang={lang} />
        <span>{fill(t.day.doors, { time: call.doors })}</span>
        <span>{call.genres.join(", ")}</span>
        <Badge variant="outline" className="font-mono">
          {call.pay}
        </Badge>
      </div>

      <div className="flex flex-col gap-sm">
        <SectionHeading as="h3" trailing={<span className="text-label text-muted-foreground">{fill(t.day.confirmedOf, { confirmed, total: call.total })}</span>}>
          {t.day.lineup}
        </SectionHeading>
        <ul className="flex flex-col gap-sm">
          {call.lineup.map((act) => (
            <li key={act.name} className="flex items-center gap-sm">
              <Avatar kind="act" name={act.name} src={act.photoSrc} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body">{act.name}</span>
                <span className="truncate text-caption text-muted-foreground">{act.meta}</span>
              </span>
              <StatusBadge group="application" status={act.status} lang={lang} />
            </li>
          ))}
          {open ? (
            <li className="flex items-center justify-center gap-2 rounded-sm border border-dashed px-3 py-2.5 text-label text-muted-foreground">
              <UserPlusIcon aria-hidden className="size-4" />
              {plural(t.day.openSlots, open)}
            </li>
          ) : null}
        </ul>
      </div>

      {call.pending > 0 ? (
        <Link
          href={call.hrefs.review}
          className="flex items-center gap-sm rounded-sm bg-secondary p-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-label font-title">{call.newApplications ? plural(t.day.newApplications, call.newApplications) : plural(t.day.pending, call.pending)}</span>
            {call.newApplications ? <span className="text-caption text-muted-foreground">{plural(t.day.pending, call.pending)}</span> : null}
          </span>
          <span className="flex items-center gap-1 text-label font-title text-primary">
            {t.day.review}
            <ChevronRightIcon aria-hidden className="size-4" />
          </span>
        </Link>
      ) : !isComplete(call) && call.date >= today ? (
        <p className="text-label text-muted-foreground">{t.day.noApplications}</p>
      ) : null}

      {openNight ? (
        <Button asChild variant="secondary">
          <Link href={call.hrefs.lineup}>
            {t.day.openNight}
            <ChevronRightIcon aria-hidden />
          </Link>
        </Button>
      ) : null}
    </section>
  );
}

function NextGig({ copy: t, lang, calls, today, hrefs }: { copy: VenueCalendarCopy; lang: Locale; calls: VenueCall[]; today: string; hrefs: VenueCalendarProps["hrefs"] }) {
  const gig = calls.find((c) => isComplete(c));
  if (!gig) return null;
  const days = differenceInCalendarDays(parseISO(gig.date), parseISO(today));
  const acts = gig.lineup.filter((a) => a.status === "accepted").map((a) => a.name);
  return (
    <section aria-label={days === 0 ? t.nextGig.tonight : fill(t.nextGig.label, { days: plural(t.nextGig.days, days) })} className="flex items-center gap-sm rounded-card border p-inset-md">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-label text-muted-foreground">
          {days === 0 ? (
            t.nextGig.tonight
          ) : (
            <>
              {fill(t.nextGig.label, { days: "" }).trim()} <span className="text-primary">{plural(t.nextGig.days, days)}</span>
            </>
          )}
        </p>
        <p className="text-body font-title first-letter:uppercase">
          {format(parseISO(gig.date), "EEE d MMMM", { locale: lang === "fr" ? fr : enGB })} · {gig.doors}
        </p>
        <p className="truncate text-label text-muted-foreground">{acts.join(", ")}</p>
      </div>
      <Button asChild variant="outline" size="icon" className="shrink-0 rounded-full">
        <Link href={hrefs.message} aria-label={t.nextGig.message}>
          <MessageCircleIcon aria-hidden />
        </Link>
      </Button>
    </section>
  );
}

function CallList({ copy: t, lang, calls, today, onCancel }: { copy: VenueCalendarCopy; lang: Locale; calls: VenueCall[]; today: string; onCancel?: VenueCalendarProps["onCancel"] }) {
  const dateLocale = lang === "fr" ? fr : enGB;
  const [tab, setTab] = useState<ListTab>("upcoming");
  const [filter, setFilter] = useState<ListFilter>("all");
  const byDate = (a: VenueCall, b: VenueCall) => a.date.localeCompare(b.date);
  const lists: Record<ListTab, VenueCall[]> = {
    upcoming: calls.filter((c) => c.status !== "cancelled" && c.date >= today).sort(byDate),
    past: calls.filter((c) => c.status !== "cancelled" && c.date < today).sort((a, b) => byDate(b, a)),
    cancelled: calls.filter((c) => c.status === "cancelled").sort(byDate),
  };
  const filtered = (list: VenueCall[]) => (filter === "all" ? list : list.filter((c) => (filter === "complete" ? isComplete(c) : !isComplete(c))));

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as ListTab)} className="gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm border-b">
        <TabsList variant="line" aria-label={t.list.tabsLabel}>
          {(["upcoming", "past", "cancelled"] as const).map((key) => (
            <TabsTrigger key={key} value={key} className="gap-2 px-3 text-label">
              {t.list[key]}
              <span className="text-caption text-muted-foreground tabular-nums">{lists[key].length}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {tab === "upcoming" ? (
          <ChoiceChips
            type="single"
            aria-label={t.list.filtersLabel}
            value={filter}
            onValueChange={(value) => setFilter((value || "all") as ListFilter)}
            options={[
              { value: "all", label: t.list.all },
              { value: "needActs", label: t.list.needActs },
              { value: "complete", label: t.list.complete },
            ]}
            className="pb-2"
          />
        ) : null}
      </div>
      {(["upcoming", "past", "cancelled"] as const).map((key) => {
        const list = key === "upcoming" ? filtered(lists[key]) : lists[key];
        const months = [...new Set(list.map((c) => c.date.slice(0, 7)))];
        return (
          <TabsContent key={key} value={key} className="flex flex-col gap-lg">
            {list.length === 0 ? (
              <EmptyState>{lists[key].length ? t.list.emptyFilter : t.list.empty[key]}</EmptyState>
            ) : (
              months.map((m) => (
                <section key={m} aria-label={format(parseISO(`${m}-01`), "MMMM yyyy", { locale: dateLocale })} className="flex flex-col gap-sm">
                  <GroupHeading>{format(parseISO(`${m}-01`), "MMMM yyyy", { locale: dateLocale })}</GroupHeading>
                  <ul className="flex flex-col divide-y overflow-hidden rounded-card border bg-card">
                    {list
                      .filter((c) => c.date.startsWith(m))
                      .map((c) => (
                        <CallRow key={c.id} copy={t} lang={lang} call={c} past={key === "past"} onCancel={onCancel} />
                      ))}
                  </ul>
                </section>
              ))
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

function CallRow({ copy: t, lang, call, past, onCancel }: { copy: VenueCalendarCopy; lang: Locale; call: VenueCall; past: boolean; onCancel?: VenueCalendarProps["onCancel"] }) {
  const dateLocale = lang === "fr" ? fr : enGB;
  const [cancelling, setCancelling] = useState(false);
  const confirmed = call.lineup.filter((a) => a.status === "accepted");
  const shortlisted = call.lineup.filter((a) => a.status === "retained");
  const cancelled = call.status === "cancelled";
  const names = [...confirmed.map((a) => a.name), ...shortlisted.map((a) => fill(t.list.shortlistedTag, { name: a.name }))];
  const action = cancelled
    ? null
    : call.pending > 0 && !past
      ? { label: t.list.review, href: call.hrefs.review, accent: true }
      : confirmed.length
        ? { label: t.list.lineup, href: call.hrefs.lineup, accent: false }
        : { label: t.list.share, href: call.hrefs.share, accent: false };

  return (
    <li className={cn("grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-md gap-y-sm px-inset-md py-3 md:grid-cols-[3.5rem_minmax(0,1.2fr)_minmax(0,1fr)_7rem_auto]", cancelled && "text-muted-foreground")}>
      <span className="flex flex-col items-center leading-none">
        <span className="text-caption text-muted-foreground uppercase">{format(parseISO(call.date), "EEE", { locale: dateLocale })}</span>
        <span className="text-title-md font-title tabular-nums">{format(parseISO(call.date), "d")}</span>
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-body font-title">{call.title}</span>
          {/* Phones show the badge only when the Call isn't open (benchmark artists.md §1). */}
          <span className={cn("flex", call.status === "open" || call.status === "partially_filled" ? "max-md:hidden" : null)}>
            <StatusBadge group="availability" status={call.status} lang={lang} />
          </span>
        </span>
        <span className="truncate text-label text-muted-foreground max-md:hidden">
          {call.doors} · {call.genres.join(", ")} · {call.pay}
        </span>
        {/* Phones (Wonder: Venue Mobile List): one line, how full it is and what's new. */}
        <span className="text-caption text-muted-foreground md:hidden">
          {[
            fill(t.day.confirmedOf, { confirmed: confirmed.length, total: call.total }),
            call.newApplications ? fill(t.list.newCount, { n: call.newApplications }) : call.pending ? fill(t.list.pending, { n: call.pending }) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
      <span className="flex min-w-0 flex-col gap-1 max-md:hidden">
        <LineupSlots total={call.total} confirmed={confirmed.length} shortlisted={shortlisted.length} label={fill(t.day.confirmedOf, { confirmed: confirmed.length, total: call.total })} className="items-start" />
        <span className="truncate text-caption text-muted-foreground">{names.length ? names.join(" · ") : t.list.noActs}</span>
      </span>
      <span className="flex flex-col items-end text-caption text-muted-foreground max-md:hidden">
        {call.newApplications ? (
          <span className="flex items-center gap-1 text-foreground">
            <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
            {fill(t.list.newCount, { n: call.newApplications })}
          </span>
        ) : null}
        {call.pending ? fill(t.list.pending, { n: call.pending }) : !cancelled && !past && !confirmed.length ? t.list.noApplications : null}
      </span>
      <span className="flex items-center justify-end gap-1 max-md:col-start-3 max-md:row-start-1">
        {action ? (
          <Link
            href={action.href}
            className={cn("flex items-center gap-1 rounded-sm px-2 py-1 text-label font-title outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50", action.accent ? "text-primary" : "text-foreground")}
          >
            {action.label}
            <ChevronRightIcon aria-hidden className="size-4" />
            <span className="sr-only">: {call.title}</span>
          </Link>
        ) : null}
        {!cancelled && !past ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={fill(t.list.more, { title: call.title })}>
                <MoreHorizontalIcon aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={call.hrefs.edit}>{t.list.edit}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => onCancel && setCancelling(true)}>
                {t.list.cancel}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        {onCancel ? (
          <CancelCallDialog
            copy={t.cancelDialog}
            name={`${call.title} · ${format(parseISO(call.date), "EEE d MMM", { locale: dateLocale })}`}
            applicants={call.pending + call.lineup.length}
            open={cancelling}
            onOpenChange={setCancelling}
            onConfirm={() => onCancel(call)}
          />
        ) : null}
      </span>
    </li>
  );
}
