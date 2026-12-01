"use client";

import { useState } from "react";
import { DownloadIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { SettingsCopy } from "@/i18n/app/settings";
import { format as fill } from "@/i18n/app/venue-onboarding";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { GroupHeading } from "@/components/showtime/group-heading";
import { ListCard } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { SettingsRow } from "@/components/showtime/settings-row";
import { DeleteAccountDialog, type AffectedNight } from "@/components/showtime/delete-account-dialog";
import { alwaysOn, notificationGroups, type NotificationKind } from "./notification-groups";

export type Side = "venue" | "artist";

// The sections of Settings, shared by the venue (one page) and the artist (one screen per
// section on phones). Nothing is saved yet (no sign-in): each change updates local state, where
// the real app writes profiles.locale / email_digest and muted_notifications right away.

export function AccountSection({ copy, email, locale, onLocaleChange, signOut = "row" }: {
  copy: SettingsCopy;
  email: string;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  /** row: inside the card (desktop); none: the screen shows its own Sign out button. */
  signOut?: "row" | "none";
}) {
  const t = copy.account;
  const [sent, setSent] = useState(false);
  return (
    <div className="flex flex-col gap-sm">
      <ListCard aria-label={copy.sections.account.title}>
        <SettingsRow
          title={t.email}
          note={`${email} · ${t.emailNote}`}
          action={
            <Button variant="outline" size="sm" onClick={() => setSent(true)}>
              {t.change}
            </Button>
          }
        />
        <SettingsRow
          title={t.language}
          note={t.languageNote}
          action={
            <ToggleGroup type="single" variant="outline" size="sm" value={locale} onValueChange={(v) => v && onLocaleChange(v as Locale)} aria-label={t.language}>
              {(["fr", "en"] as const).map((l) => (
                <ToggleGroupItem key={l} value={l} lang={l} className="px-3 data-[state=off]:text-muted-foreground data-[state=on]:bg-secondary data-[state=on]:text-foreground">
                  {/* FR / EN on phones (Wonder: Artist Settings), the full name from sm. */}
                  <span className="sm:hidden">{l.toUpperCase()}</span>
                  <span className="max-sm:hidden">{t.languages[l]}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          }
        />
        {signOut === "row" ? (
          <li>
            <button type="button" className="flex w-full px-inset-md py-3.5 text-left text-label font-title outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset">
              {t.signOut}
            </button>
          </li>
        ) : null}
      </ListCard>
      {sent ? <Notice tone="info">{fill(t.changeSent, { email })}</Notice> : null}
    </div>
  );
}

export function NotificationSettings({ copy, side, muted, onToggle, emailDigest, onEmailDigestChange, headingLevel = "h3" }: {
  copy: SettingsCopy;
  side: Side;
  muted: NotificationKind[];
  onToggle: (kind: NotificationKind, on: boolean) => void;
  emailDigest: boolean;
  onEmailDigestChange: (on: boolean) => void;
  headingLevel?: "h2" | "h3";
}) {
  const t = copy.notifications;
  return (
    <div className="flex flex-col gap-lg">
      <p className="text-label text-muted-foreground">{side === "venue" ? t.venueIntro : t.artistIntro}</p>
      {notificationGroups[side].map((group) => (
        <section key={group.key} aria-labelledby={`notif-${group.key}`} className="flex flex-col gap-2">
          <GroupHeading as={headingLevel} id={`notif-${group.key}`} className="px-1">{t.groups[group.key]}</GroupHeading>
          <ListCard>
            {group.kinds.map((kind) => {
              const locked = alwaysOn.includes(kind);
              return (
                <SettingsRow
                  key={kind}
                  title={t.kinds[kind].title}
                  note={t.kinds[kind].note}
                  switch={{ checked: locked || !muted.includes(kind), disabled: locked, onCheckedChange: (on) => onToggle(kind, on) }}
                />
              );
            })}
          </ListCard>
        </section>
      ))}
      <section aria-labelledby="notif-where" className="flex flex-col gap-2">
        <GroupHeading as={headingLevel} id="notif-where" className="px-1">{t.groups.where}</GroupHeading>
        <ListCard>
          <SettingsRow title={t.digest.title} note={t.digest.note} switch={{ checked: emailDigest, onCheckedChange: onEmailDigestChange }} />
          <SettingsRow title={t.phone.title} note={t.phone.note} value={t.phone.later} tone="muted" />
        </ListCard>
      </section>
    </div>
  );
}

export function DataSection({ copy, side, name, affected, icons }: {
  copy: SettingsCopy;
  side: Side;
  /** The venue's or act's name, typed to confirm deletion. */
  name: string;
  affected: AffectedNight[];
  /** Phones: icons on the left of the rows. */
  icons?: boolean;
}) {
  const t = copy.data;
  const [requested, setRequested] = useState(false);
  const request = () => setRequested(true);
  return (
    <div className="flex flex-col gap-sm">
      <ListCard aria-label={copy.sections.data.title}>
        <SettingsRow
          title={t.download.title}
          note={requested ? t.download.done : t.download.note}
          icon={icons ? <DownloadIcon /> : undefined}
          action={
            requested ? undefined : (
              <Button variant="outline" size="sm" onClick={request}>
                <DownloadIcon aria-hidden />
                {t.download.action}
              </Button>
            )
          }
        />
        <SettingsRow
          title={t.delete.title}
          note={side === "venue" ? t.delete.venueNote : t.delete.artistNote}
          tone="destructive"
          action={
            <DeleteAccountDialog
              copy={copy.deleteDialog}
              side={side}
              name={name}
              affected={affected}
              onDownload={requested ? undefined : request}
              onConfirm={() => undefined}
              trigger={
                <Button variant="outline" size="sm" className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive">
                  {t.delete.action}
                </Button>
              }
            />
          }
        />
      </ListCard>
    </div>
  );
}
