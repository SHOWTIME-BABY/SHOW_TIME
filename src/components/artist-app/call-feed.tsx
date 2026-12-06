"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { BellIcon, CalendarDaysIcon, ChevronDownIcon, NewspaperIcon, SearchIcon } from "lucide-react";
import { enGB, fr } from "date-fns/locale";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { GroupHeading } from "@/components/showtime/group-heading";
import { EmptyState } from "@/components/showtime/empty-state";
import { AvailabilityCard } from "@/components/showtime/availability-card";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { countLine, fill, longDate, monthName, payAmount, shortDate, subtitle } from "./format";
import { plural } from "@/i18n/app/venue-app";
import type { ArtistCall, Tag } from "./types";

type CallFeedProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  calls: ArtistCall[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  cities: string[];
  city: string;
  /** The act's genres, offered as filter chips. */
  genres: Tag[];
  /** Call pages live at `${callBase}/${id}` (a string: server pages can't pass functions). */
  hrefs: { callBase: string; notifications: string };
  unreadNotifications?: boolean;
  /** A logged-out visitor (decision 21 Nov 2026): cards say "Sign up to see the pay" instead of the pay (2 Dec), and there's no bell. */
  signUpHref?: string;
};

const NEARBY_KM = 5;

// The artist's Call feed (Wonder: Artist Call Feed; benchmark: Spotify and DICE). A list grouped
// by date, open Calls only, with filter chips above: Following, Nearby, This week and the act's
// genres. No calendar view for artists: a list by date answers "what's on in March?" better.
export function CallFeed({ copy, lang, calls, today, cities, hrefs, unreadNotifications, signUpHref, ...props }: CallFeedProps) {
  const t = copy.feed;
  const [city, setCity] = useState(props.city);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<string[]>([]);
  const [view, setView] = useState<"feed" | "calendar">("feed");
  const [day, setDay] = useState<string | null>(null);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase();
    return calls
      .filter((c) => c.status === "open" || c.status === "partially_filled")
      .filter((c) => c.venue.city === city)
      .filter((c) => !words || c.venue.name.toLowerCase().includes(words) || c.lineup.some((a) => a.name.toLowerCase().includes(words)))
      .filter((c) => !filters.includes("following") || c.venue.followed)
      .filter((c) => !filters.includes("nearby") || (c.venue.distanceKm ?? Infinity) <= NEARBY_KM)
      .filter((c) => !filters.includes("week") || differenceInCalendarDays(parseISO(c.date), parseISO(today)) < 7)
      .filter((c) => {
        const wanted = filters.filter((f) => f.startsWith("genre:")).map((f) => f.slice(6));
        return !wanted.length || !c.genres.length || c.genres.some((g) => wanted.includes(g.slug));
      })
      .sort((a, b) => a.date.localeCompare(b.date) || a.doors.localeCompare(b.doors));
  }, [calls, city, query, filters, today]);

  // "This week", then "Later in September" for the rest of this month, then one group per month.
  const groups = useMemo(() => {
    const thisMonth = monthName(today, lang);
    const out: { heading: string; calls: ArtistCall[] }[] = [];
    for (const c of shown) {
      const heading =
        differenceInCalendarDays(parseISO(c.date), parseISO(today)) < 7
          ? t.thisWeekHeading
          : monthName(c.date, lang) === thisMonth
            ? fill(t.laterIn, { month: thisMonth })
            : capitalize(monthName(c.date, lang));
      const group = out.find((g) => g.heading === heading);
      if (group) group.calls.push(c);
      else out.push({ heading, calls: [c] });
    }
    return out;
  }, [shown, today, lang, t]);

  const card = (c: ArtistCall) => (
    <AvailabilityCard
      layout="row"
      lang={lang}
      href={`${hrefs.callBase}/${c.id}`}
      call={{
        venueName: c.venue.name,
        coverSrc: c.venue.coverSrc,
        payType: signUpHref ? "" : t.payTypes[c.payType],
        payAmount: signUpHref ? undefined : payAmount(c, lang),
        payHidden: signUpHref ? t.payHidden : undefined,
        dateLine: shortDate(c.date, lang),
        genres: c.genres.map((g) => g.label),
        countLine: c.application ? `${countLine(c, t)} · ${t.applicationStatus[c.application]}` : countLine(c, t),
        when: `${shortDate(c.date, lang)} · ${c.doors}`,
        subtitle: subtitle(c),
        status: c.status,
      }}
    />
  );

  // Calendar view (decision 17 Nov 2026): the same Calls and filters laid out by date. Days with
  // open Calls are bright, the rest dimmed; a hollow pink dot = applied, filled = confirmed.
  const callDays = [...new Set(shown.map((c) => c.date))];
  const selectedDay = day && callDays.includes(day) ? day : callDays[0] ?? null;
  const dayCalls = shown.filter((c) => c.date === selectedDay);
  const mine = calls.filter((c) => c.venue.city === city && c.application);
  const toDates = (list: string[]) => list.map((d) => parseISO(d));

  const chips = [
    { value: "following", label: t.following },
    { value: "nearby", label: t.nearby },
    { value: "week", label: t.thisWeek },
    ...props.genres.map((g) => ({ value: `genre:${g.slug}`, label: g.label })),
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-lg px-inset-md py-inset-md md:px-inset-lg md:py-xl">
      <div className="relative md:hidden">
        <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.shell.search} aria-label={copy.shell.search} className="pl-11" />
      </div>

      <div className="flex items-center justify-between gap-md">
        <h1 className="sr-only md:not-sr-only md:text-display-sm md:font-title">{fill(t.title, { city })}</h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="-ml-3 text-title-sm font-title md:order-last md:ml-0" aria-label={`${t.city}: ${city}`}>
              {city}
              <ChevronDownIcon aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuRadioGroup value={city} onValueChange={setCity}>
              {cities.map((c) => (
                <DropdownMenuRadioItem key={c} value={c}>
                  {c}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="hidden items-center gap-sm md:flex">
          <div className="relative w-72">
            <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.shell.search} aria-label={copy.shell.search} className="pl-11" />
          </div>
        </div>
        <Button variant="ghost" onClick={() => setView(view === "feed" ? "calendar" : "feed")} className="ml-auto text-muted-foreground md:ml-0">
          {view === "feed" ? <CalendarDaysIcon aria-hidden /> : <NewspaperIcon aria-hidden />}
          {view === "feed" ? t.viewCalendar : t.viewFeed}
        </Button>
        {signUpHref ? null : (
          <Link
            href={hrefs.notifications}
            aria-label={t.notifications}
            className="relative flex size-10 items-center justify-center rounded-full border text-foreground hover:bg-overlay-hover md:hidden"
          >
            <BellIcon aria-hidden className="size-4.5" />
            {unreadNotifications ? <span className="absolute top-2 right-2.5 size-1.5 rounded-full bg-primary" /> : null}
          </Link>
        )}
      </div>

      <div className="-mx-inset-md flex items-center gap-sm overflow-x-auto px-inset-md [scrollbar-width:none] md:mx-0 md:px-0">
        <ChoiceChips type="multiple" aria-label={t.filters} options={chips} value={filters} onValueChange={setFilters} className="flex-nowrap" />
        {filters.length ? (
          <Button variant="ghost" size="sm" onClick={() => setFilters([])} className="shrink-0 text-primary hover:text-primary">
            {t.clear}
          </Button>
        ) : null}
      </div>

      {view === "calendar" ? (
        <div className="grid gap-lg lg:grid-cols-[auto_1fr]">
          <Calendar
            mode="single"
            selected={selectedDay ? parseISO(selectedDay) : undefined}
            onSelect={(d) => d && setDay(format(d))}
            locale={lang === "fr" ? fr : enGB}
            weekStartsOn={1}
            defaultMonth={parseISO(selectedDay ?? today)}
            disabled={(d) => !callDays.includes(format(d))}
            modifiers={{ applied: toDates(mine.filter((c) => c.application !== "accepted").map((c) => c.date)), confirmed: toDates(mine.filter((c) => c.application === "accepted").map((c) => c.date)) }}
            modifiersClassNames={{
              applied: "relative after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:border after:border-primary",
              confirmed: "relative after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-primary",
            }}
            classNames={{ day: "[&:not([data-disabled=true])_button]:font-strong", today: "" }}
            aria-label={t.viewCalendar}
            className="w-full bg-transparent p-0 [--cell-size:--spacing(12)] lg:w-auto [&_[data-selected-single=true]]:border [&_[data-selected-single=true]]:border-foreground/60 [&_[data-selected-single=true]]:bg-secondary [&_[data-selected-single=true]]:text-foreground"
          />
          <section aria-live="polite" className="flex flex-col gap-sm">
            {selectedDay ? (
              <>
                <h2 className="flex items-baseline justify-between text-title-sm font-title text-primary">
                  {capitalize(longDate(selectedDay, lang).replace(/ \d{4}$/, ""))}
                  <span className="text-caption font-normal text-muted-foreground">{plural(t.calls, dayCalls.length)}</span>
                </h2>
                <ul className="flex flex-col gap-sm">
                  {dayCalls.map((c) => (
                    <li key={c.id}>{card(c)}</li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState>{filters.length || query ? t.empty : fill(t.emptyAll, { city })}</EmptyState>
            )}
          </section>
        </div>
      ) : groups.length === 0 ? (
        <EmptyState>{filters.length || query ? t.empty : fill(t.emptyAll, { city })}</EmptyState>
      ) : (
        groups.map((group) => (
          <section key={group.heading} aria-labelledby={`feed-${group.heading}`} className="flex flex-col gap-sm">
            <GroupHeading id={`feed-${group.heading}`}>{group.heading}</GroupHeading>
            <ul className="grid gap-sm lg:grid-cols-2">
              {group.calls.map((c) => (
                <li key={c.id}>{card(c)}</li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

/** "YYYY-MM-DD" of a calendar day, in local time. */
function format(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
