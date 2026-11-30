"use client";

import { useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { ChevronLeftIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { NotificationsCopy } from "@/i18n/app/notifications";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/showtime/empty-state";
import { GroupHeading } from "@/components/showtime/group-heading";
import { NotificationRow, type NotificationTone } from "@/components/showtime/notification-row";
import { fill, groupByTime, relativeTime } from "./format";
import type { ArtistNotification, ArtistNotificationKind } from "./types";

type ArtistNotificationsProps = {
  copy: NotificationsCopy;
  lang: Locale;
  notifications: ArtistNotification[];
  /** ISO, from the server. */
  now: string;
  /** Ask for push permission: only once the act has applied somewhere and hasn't answered yet (benchmark artists.md §6). */
  askPush?: boolean;
  hrefs: { back: string };
  /** Asks the browser for permission; the screen only hides the card. */
  onTurnOnPush?: () => void;
};

const tones: Record<ArtistNotificationKind, NotificationTone> = {
  shortlisted: "accent",
  message: "muted",
  confirmed: "accent",
  new_call: "muted",
  closing_soon: "warning",
  proposal: "accent",
  not_selected: "muted",
  cancelled: "muted",
  group_message: "muted",
};

// The artist's Notifications (Wonder: Artist Notifications; benchmark artists.md §6: eBay's
// coloured label and one action per row, Best Buy's date groups and retention note). No category
// tabs at launch: the volume is low. Conversations themselves stay in Inbox.
export function ArtistNotifications({ copy: t, lang, now, askPush, hrefs, onTurnOnPush, ...props }: ArtistNotificationsProps) {
  const [items, setItems] = useState(props.notifications);
  const [pushCard, setPushCard] = useState(!!askPush);
  const nowDate = parseISO(now);
  const unread = items.some((n) => !n.read);

  function row(n: ArtistNotification) {
    const k = t.artist.kinds[n.kind];
    const date = n.date ? format(parseISO(n.date), "EEE d MMM", { locale: lang === "fr" ? fr : enGB }) : "";
    const detail =
      n.kind === "proposal" && n.text ? fill(t.artist.recommendedBy, { name: n.text }) : n.kind === "confirmed" && n.text ? `${n.call} · ${fill(t.artist.yourSet, { time: n.text })}` : n.call;
    return {
      title: fill(k.title, { venue: n.venue.name, author: n.author ?? n.venue.name, text: n.text ?? "", date }),
      detail,
      time: relativeTime(n.at, nowDate, t.time, lang),
      unread: !n.read,
      label: { text: k.label, tone: tones[n.kind] },
      image: { name: n.venue.name, src: n.venue.coverSrc },
      action: { label: k.action, href: n.href },
    };
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-md py-inset-md md:py-xl">
      <header className="flex items-center justify-between gap-sm px-inset-md">
        <div className="flex items-center gap-sm">
          <Button asChild variant="outline" size="icon" className="rounded-full">
            <Link href={hrefs.back} aria-label={t.back}>
              <ChevronLeftIcon aria-hidden />
            </Link>
          </Button>
          <h1 className="text-display-sm font-title">{t.title}</h1>
        </div>
        {unread ? (
          <Button variant="link" className="px-0 text-primary" onClick={() => setItems((list) => list.map((n) => ({ ...n, read: true })))}>
            {t.markAllRead}
          </Button>
        ) : null}
      </header>

      {pushCard ? (
        <section aria-labelledby="push-title" className="mx-inset-md flex flex-col gap-sm rounded-card bg-card p-inset-md">
          <h2 id="push-title" className="text-title-sm font-title">
            {t.push.title}
          </h2>
          <p className="text-body text-muted-foreground">{t.push.body}</p>
          <div className="grid grid-cols-2 gap-sm">
            <Button
              onClick={() => {
                onTurnOnPush?.();
                setPushCard(false);
              }}
            >
              {t.push.turnOn}
            </Button>
            <Button variant="outline" onClick={() => setPushCard(false)}>
              {t.push.notNow}
            </Button>
          </div>
        </section>
      ) : null}

      {items.length === 0 ? (
        <EmptyState>{t.empty}</EmptyState>
      ) : (
        groupByTime(items, nowDate).map(({ group, items: list }) => (
          <section key={group} aria-labelledby={`notif-${group}`} className="flex flex-col">
            <GroupHeading id={`notif-${group}`} className="px-inset-md pb-1">
              {t.groups[group]}
            </GroupHeading>
            <ul className="flex flex-col">
              {list.map((n) => (
                <li key={n.id}>
                  <NotificationRow notification={row(n)} unreadLabel={t.unread} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <p className="px-inset-md pt-sm text-center text-label text-muted-foreground">{t.artist.footer}</p>
    </div>
  );
}
