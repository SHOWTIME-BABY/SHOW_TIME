"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { parseISO } from "date-fns";
import { BellIcon, SettingsIcon, XIcon } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import type { Locale } from "@/i18n/config";
import type { NotificationsCopy } from "@/i18n/app/notifications";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { EmptyState } from "@/components/showtime/empty-state";
import { GroupHeading } from "@/components/showtime/group-heading";
import { NotificationRow } from "@/components/showtime/notification-row";
import { fill, groupByTime, relativeTime } from "./format";
import { venueFilterOf, type VenueNotification, type VenueNotificationFilter } from "./types";

type VenueNotificationsProps = {
  copy: NotificationsCopy;
  lang: Locale;
  notifications: VenueNotification[];
  /** ISO, from the server. */
  now: string;
  settingsHref: string;
  /** Which way the panel opens: beside the sidebar (desktop) or under the header (phone). */
  side?: "right" | "bottom";
};

type Filter = "all" | VenueNotificationFilter;

// The venue's bell (Wonder: Notifications Panel): news that needs nothing from the venue, grouped
// Today / This week / Earlier, filtered All / Applications / Lineups / Calls as in Wonder (the
// benchmark advised no filters at launch for artists; venues get many "applied" updates). What
// needs the venue is in Waiting on you instead (decision 21 Nov 2026). Opens beside the sidebar.
export function VenueNotifications({ copy: t, lang, now, settingsHref, side = "right", ...props }: VenueNotificationsProps) {
  const [items, setItems] = useState(props.notifications);
  const [filter, setFilter] = useState<Filter>("all");
  const titleId = useId();
  const nowDate = parseISO(now);
  const unread = items.filter((n) => !n.read).length;
  const shown = filter === "all" ? items : items.filter((n) => venueFilterOf[n.kind] === filter);

  function row(n: VenueNotification) {
    const extra =
      n.kind === "lineup_complete" && n.count ? fill(t.venue.ofActs, { n: n.count.n, total: n.count.total ?? n.count.n }) : n.kind === "applications_closed" && n.count ? plural(t.venue.applied, n.count.n) : null;
    return {
      title: fill(t.venue.kinds[n.kind], { act: n.act ?? "", by: n.by ?? "" }),
      detail: [n.call, extra].filter(Boolean).join(" · "),
      time: relativeTime(n.at, nowDate, t.time, lang),
      unread: !n.read,
    };
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={unread ? `${t.title}: ${unread} ${t.unread}` : t.title}
          className="relative rounded-md p-2 text-muted-foreground outline-none hover:bg-overlay-hover hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-secondary data-[state=open]:text-foreground"
        >
          <BellIcon aria-hidden className="size-5" />
          {unread ? <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-background" /> : null}
        </button>
      </PopoverTrigger>

      <PopoverContent aria-labelledby={titleId} side={side} align="start" sideOffset={12} className="flex max-h-[calc(100dvh-2rem)] w-100 max-w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-card p-0">
        <div className="flex flex-col gap-sm border-b p-inset-md">
          <div className="flex items-center justify-between gap-sm">
            <h2 id={titleId} className="text-title-sm font-title">
              {t.title}
            </h2>
            <div className="flex items-center gap-1">
              {unread ? (
                <Button variant="link" size="sm" className="text-primary" onClick={() => setItems((list) => list.map((n) => ({ ...n, read: true })))}>
                  {t.markAllRead}
                </Button>
              ) : null}
              <Button asChild variant="ghost" size="icon">
                <Link href={settingsHref} aria-label={t.settings}>
                  <SettingsIcon aria-hidden />
                </Link>
              </Button>
              <PopoverPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label={t.back}>
                  <XIcon aria-hidden />
                </Button>
              </PopoverPrimitive.Close>
            </div>
          </div>
          <ChoiceChips
            type="single"
            aria-label={t.venue.filtersLabel}
            value={filter}
            onValueChange={(value) => setFilter((value || "all") as Filter)}
            options={(["all", "applications", "lineups", "calls"] as const).map((value) => ({ value, label: t.venue.filters[value] }))}
          />
        </div>

        <div className="flex flex-col gap-sm overflow-y-auto py-sm">
          {shown.length === 0 ? (
            <EmptyState size="inline" className="px-inset-md">
              {items.length ? t.venue.emptyFilter : t.empty}
            </EmptyState>
          ) : (
            groupByTime(shown, nowDate).map(({ group, items: list }) => (
              <section key={group} aria-labelledby={`${titleId}-${group}`} className="flex flex-col">
                <GroupHeading as="h3" id={`${titleId}-${group}`} className="px-inset-md pb-1">
                  {t.groups[group]}
                </GroupHeading>
                <ul className="flex flex-col">
                  {list.map((n) => (
                    <li key={n.id}>
                      <NotificationRow notification={row(n)} href={n.href} unreadLabel={t.unread} />
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        <p className="border-t p-inset-md text-center text-label text-muted-foreground">{t.venue.footer}</p>
      </PopoverContent>
    </Popover>
  );
}
