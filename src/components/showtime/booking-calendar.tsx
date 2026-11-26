"use client";

import { useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import frLocale from "@fullcalendar/core/locales/fr";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import type { Locale } from "@/i18n/config";
import type { AvailabilityStatus } from "@/components/showtime/status-badge";
import { cn } from "@/lib/utils";
import "./booking-calendar.css";

export type CalendarCall = {
  id: string;
  /** "YYYY-MM-DD", the night. */
  date: string;
  /** The Call's title, or its genres when it has none. */
  title: string;
  /** "21:00". */
  doors: string;
  status: AvailabilityStatus;
  confirmed: number;
  total: number;
  /** Applications the venue hasn't opened yet. */
  newApplications: number;
};

export type BookingCalendarCopy = {
  legend: { label: string; open: string; complete: string; newApplications: string };
  /** "{n} new", on the day. */
  newCount: string;
  /** Read after newCount: " applications". */
  newCountRest: string;
  /** Read for a day with a Call: "{title}, doors {doors}, {confirmed} of {total} acts confirmed". */
  dayCall: string;
  /** "today". */
  today: string;
  /** Read for an empty day: "no Call". */
  dayEmpty: string;
};

type BookingCalendarProps = {
  copy: BookingCalendarCopy;
  lang: Locale;
  /** Live Calls only: cancelled ones are left out of the month (decision 18 Nov 2026). */
  calls: CalendarCall[];
  /** The month shown, "YYYY-MM". Controlled: the screen's own header moves it. */
  month: string;
  /** "YYYY-MM-DD" from the server. */
  today: string;
  /** The day open in the panel beside the grid. */
  selected?: string;
  onSelect: (date: string) => void;
  className?: string;
};

const iso = (date: Date) => format(date, "yyyy-MM-dd");
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
const complete = (call: CalendarCall) => call.status === "filled" || call.confirmed >= call.total;

// The venue's month of Calls (Wonder: Venue Desktop Calendar, Venue Calendar Month; benchmark
// venues.md §3: HoneyBook fill styles + legend, 7shifts amber open shifts, Jobber day counters).
// FullCalendar's day grid (roadmap: not hand-rolled) themed with Showtime's tokens. Each day is one
// button covering the cell, named with everything on it; the Call chip and the "new" count are
// decorative copies of that name. Open = dashed amber, lineup complete = solid pink, plus a legend,
// so colour is never the only signal (WCAG 1.4.1).
export function BookingCalendar({ copy, lang, calls, month, today, selected, onSelect, className }: BookingCalendarProps) {
  const ref = useRef<FullCalendar>(null);
  const byDate = new Map(calls.filter((c) => c.status !== "cancelled").map((c) => [c.date, c]));
  const dateLocale = lang === "fr" ? fr : enGB;

  useEffect(() => {
    ref.current?.getApi().gotoDate(`${month}-01`);
  }, [month]);

  // The day's name is its visible text (the number, "4 new") with screen-reader words around it,
  // so what's read contains what's seen (WCAG 2.5.3).
  function before(date: string) {
    return format(parseISO(date), "EEEE", { locale: dateLocale }) + " ";
  }
  function after(date: string) {
    const call = byDate.get(date);
    const rest = " " + format(parseISO(date), "MMMM", { locale: dateLocale }) + (date === today ? ` (${copy.today})` : "");
    if (!call) return `${rest}, ${copy.dayEmpty}`;
    return `${rest}, ${fill(copy.dayCall, { title: call.title, doors: call.doors, confirmed: call.confirmed, total: call.total })}${call.newApplications ? ", " : ""}`;
  }


  return (
    <div className={cn("st-booking-calendar flex flex-col gap-sm", className)}>
      <FullCalendar
        ref={ref}
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        initialDate={`${month}-01`}
        locale={lang === "fr" ? frLocale : "en-gb"}
        firstDay={1}
        headerToolbar={false}
        height="auto"
        fixedWeekCount={false}
        dayHeaderFormat={{ weekday: "short" }}
        events={[...byDate.values()].map((c) => ({ id: c.id, start: c.date, allDay: true, extendedProps: { call: c } }))}
        eventContent={({ event }) => <CallChip call={event.extendedProps.call as CalendarCall} />}
        eventDidMount={({ el }) => el.setAttribute("aria-hidden", "true")}
        // FullCalendar names each cell after its number, which leaves the chip's text out; the
        // button inside carries the day's full name, so the cell needs none of its own.
        dayCellDidMount={({ el }) => el.removeAttribute("aria-labelledby")}
        dayCellContent={({ date, isOther }) => {
          const day = iso(date);
          const call = byDate.get(day);
          const isToday = day === today;
          return (
            <button
              type="button"
              aria-pressed={day === selected}
              onClick={() => onSelect(day)}
              className={cn(
                "absolute inset-0 flex items-start justify-between gap-1 p-2 text-left outline-none",
                "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
                "aria-pressed:bg-secondary aria-pressed:ring-1 aria-pressed:ring-foreground/60 aria-pressed:ring-inset",
                "max-md:justify-center max-md:p-1",
              )}
            >
              <span className="sr-only">{before(day)}</span>
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full text-label tabular-nums",
                  // Other months in grey, this month brighter, days with a Call bold (contrast ≥ 4.5:1 for all three).
                  isOther ? "text-muted-foreground" : call ? "font-title text-foreground" : "text-foreground/80",
                  isToday && "ring-1 ring-foreground",
                )}
              >
                {date.getDate()}
              </span>
              <span className="sr-only">{after(day)}</span>
              {call?.newApplications ? (
                <span className="flex items-center gap-1 pt-1.5 text-caption text-foreground max-md:absolute max-md:top-1 max-md:right-1 max-md:pt-0">
                  <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
                  <span className="max-md:sr-only">{fill(copy.newCount, { n: call.newApplications })}</span>
                  <span className="sr-only">{copy.newCountRest}</span>
                </span>
              ) : null}
            </button>
          );
        }}
      />
      <Legend copy={copy.legend} />
    </div>
  );
}

function CallChip({ call }: { call: CalendarCall }) {
  const done = complete(call);
  return (
    <span
      className={cn(
        "flex w-full items-center justify-between gap-1 rounded-sm px-2 py-1 text-caption font-title tabular-nums max-md:justify-center max-md:px-1",
        done ? "bg-primary text-primary-foreground" : "border border-dashed border-status-availability-open text-status-availability-open",
      )}
    >
      <span className="max-md:hidden">{call.doors}</span>
      <span>
        {call.confirmed}/{call.total}
      </span>
    </span>
  );
}

function Legend({ copy }: { copy: BookingCalendarCopy["legend"] }) {
  return (
    <ul aria-label={copy.label} className="flex flex-wrap items-center gap-x-md gap-y-1 text-caption text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="h-2.5 w-4 rounded-[3px] border border-dashed border-status-availability-open" />
        {copy.open}
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="h-2.5 w-4 rounded-[3px] bg-primary" />
        {copy.complete}
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
        {copy.newApplications}
      </li>
    </ul>
  );
}
