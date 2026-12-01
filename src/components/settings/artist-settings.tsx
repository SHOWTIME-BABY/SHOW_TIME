"use client";

import { useState } from "react";
import Link from "next/link";
import { BellIcon, ChevronLeftIcon, HeartIcon } from "lucide-react";
import type { SettingsCopy } from "@/i18n/app/settings";
import { format as fill } from "@/i18n/app/venue-onboarding";
import { Avatar } from "@/components/showtime/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/showtime/empty-state";
import { GroupHeading } from "@/components/showtime/group-heading";
import { ListCard } from "@/components/showtime/list-card";
import { SettingsRow } from "@/components/showtime/settings-row";
import type { AffectedNight } from "@/components/showtime/delete-account-dialog";
import { AccountSection, DataSection, NotificationSettings } from "./settings-sections";
import { notificationCount, type NotificationKind } from "./notification-groups";
import type { SettingsPrefs } from "./venue-settings";

// The artist's Settings (Wonder: Artist Settings, Artist Settings Notifications; approved 30 Nov
// 2026), opened from the gear on the Profile tab. Artists are on their phones: the first screen
// keeps Account inline and opens Notifications and Venues you follow on screens of their own.

function ScreenTop({ title, back }: { title: string; back: { href: string; label: string } }) {
  return (
    <div className="flex items-center gap-sm px-inset-md pt-inset-md pb-3">
      <Button asChild variant="outline" size="icon" className="rounded-full">
        <Link href={back.href} aria-label={back.label}>
          <ChevronLeftIcon aria-hidden />
        </Link>
      </Button>
      <h1 className="text-title-lg font-title">{title}</h1>
    </div>
  );
}

const column = "mx-auto flex w-full max-w-xl flex-col";

export function ArtistSettings({ copy, actName, prefs, followingCount, affected, hrefs }: {
  copy: SettingsCopy;
  actName: string;
  prefs: SettingsPrefs;
  followingCount: number;
  /** Upcoming gigs and open applications deleting would change. */
  affected: AffectedNight[];
  hrefs: { back: string; notifications: string; following: string };
}) {
  const [locale, setLocale] = useState(prefs.locale);
  const count = notificationCount("artist", prefs.muted);
  return (
    <div className={column}>
      <ScreenTop title={copy.title} back={{ href: hrefs.back, label: copy.back }} />
      <div className="flex flex-col gap-lg px-inset-md pt-2 pb-8">
        <section aria-labelledby="as-account" className="flex flex-col gap-2">
          <GroupHeading id="as-account" className="px-1">{copy.sections.account.title}</GroupHeading>
          <AccountSection copy={copy} email={prefs.email} locale={locale} onLocaleChange={setLocale} signOut="none" />
        </section>
        <section aria-labelledby="as-showtime" className="flex flex-col gap-2">
          <GroupHeading id="as-showtime" className="px-1">{copy.onShowtime}</GroupHeading>
          <ListCard>
            <SettingsRow
              icon={<BellIcon />}
              title={copy.sections.notifications.title}
              note={`${fill(copy.sections.notifications.summary, count)}${prefs.emailDigest ? ` · ${copy.digestOn}` : ""}`}
              href={hrefs.notifications}
            />
            <SettingsRow icon={<HeartIcon />} title={copy.sections.following.title} note={fill(copy.sections.following.summary, { n: followingCount })} href={hrefs.following} />
          </ListCard>
        </section>
        <section aria-labelledby="as-data" className="flex flex-col gap-2">
          <GroupHeading id="as-data" className="px-1">{copy.sections.data.title}</GroupHeading>
          <DataSection copy={copy} side="artist" name={actName} affected={affected} icons />
        </section>
        <Button variant="outline" size="lg" className="w-full">
          {copy.account.signOut}
        </Button>
        <p className="text-center text-caption text-muted-foreground">{copy.artistFooter}</p>
      </div>
    </div>
  );
}

export function ArtistNotificationSettings({ copy, prefs, backHref }: { copy: SettingsCopy; prefs: SettingsPrefs; backHref: string }) {
  const [muted, setMuted] = useState(prefs.muted);
  const [digest, setDigest] = useState(prefs.emailDigest);
  const toggle = (kind: NotificationKind, on: boolean) => setMuted((m) => (on ? m.filter((k) => k !== kind) : [...m, kind]));
  return (
    <div className={column}>
      <ScreenTop title={copy.sections.notifications.title} back={{ href: backHref, label: copy.back }} />
      <div className="px-inset-md pt-1 pb-8">
        <NotificationSettings copy={copy} side="artist" muted={muted} onToggle={toggle} emailDigest={digest} onEmailDigestChange={setDigest} headingLevel="h2" />
      </div>
    </div>
  );
}

export type FollowedVenue = { id: string; name: string; details: string; photoSrc?: string; href: string };

export function FollowedVenues({ copy, venues, backHref }: { copy: SettingsCopy; venues: FollowedVenue[]; backHref: string }) {
  const t = copy.following;
  // Unfollowing keeps the row until the screen is left, so a mis-tap is undone with "Follow".
  const [unfollowed, setUnfollowed] = useState<string[]>([]);
  return (
    <div className={column}>
      <ScreenTop title={copy.sections.following.title} back={{ href: backHref, label: copy.back }} />
      <div className="flex flex-col gap-md px-inset-md pt-1 pb-8">
        {venues.length === 0 ? (
          <EmptyState>{t.empty}</EmptyState>
        ) : (
          <>
            <p className="text-label text-muted-foreground">{t.intro}</p>
            <ListCard aria-label={copy.sections.following.title}>
              {venues.map((v) => {
                const off = unfollowed.includes(v.id);
                return (
                  <li key={v.id} className="flex items-center gap-sm px-inset-md py-3">
                    <Link href={v.href} className="flex min-w-0 flex-1 items-center gap-sm rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                      <Avatar kind="venue" name={v.name} src={v.photoSrc} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-label font-title">{v.name}</span>
                        <span className="truncate text-caption text-muted-foreground">{v.details}</span>
                      </span>
                    </Link>
                    <Button
                      variant={off ? "default" : "outline"}
                      size="sm"
                      aria-label={fill(off ? t.followSr : t.unfollowSr, { venue: v.name })}
                      onClick={() => setUnfollowed((u) => (off ? u.filter((id) => id !== v.id) : [...u, v.id]))}
                    >
                      {off ? t.follow : t.unfollow}
                    </Button>
                  </li>
                );
              })}
            </ListCard>
          </>
        )}
      </div>
    </div>
  );
}
