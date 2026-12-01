"use client";

import { useState } from "react";
import { BellIcon, ShieldCheckIcon, UserIcon, type LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { SettingsCopy } from "@/i18n/app/settings";
import { format as fill } from "@/i18n/app/venue-onboarding";
import { SectionHeading } from "@/components/showtime/section-heading";
import type { AffectedNight } from "@/components/showtime/delete-account-dialog";
import { AccountSection, DataSection, NotificationSettings } from "./settings-sections";
import { notificationCount, type NotificationKind } from "./notification-groups";

export type SettingsPrefs = {
  email: string;
  locale: Locale;
  emailDigest: boolean;
  muted: NotificationKind[];
};

type Section = "account" | "notifications" | "data";
const sectionIcons: Record<Section, LucideIcon> = { account: UserIcon, notifications: BellIcon, data: ShieldCheckIcon };

// The venue's Settings (Wonder: Venue Desktop Settings, approved 30 Nov 2026): Account,
// Notifications and Your data on one page, with the section list on the left from lg (links that
// jump to each section). On phones the sections simply follow each other. The venue's own details
// (contacts for the night included) are on the venue profile, not here.
export function VenueSettings({ copy, venueName, prefs, affected }: {
  copy: SettingsCopy;
  venueName: string;
  prefs: SettingsPrefs;
  /** Upcoming Calls deleting would cancel. */
  affected: AffectedNight[];
}) {
  const [locale, setLocale] = useState(prefs.locale);
  const [digest, setDigest] = useState(prefs.emailDigest);
  const [muted, setMuted] = useState(prefs.muted);
  const toggle = (kind: NotificationKind, on: boolean) => setMuted((m) => (on ? m.filter((k) => k !== kind) : [...m, kind]));
  const count = notificationCount("venue", muted);

  const sections: { key: Section; summary: string }[] = [
    { key: "account", summary: copy.sections.account.summary },
    { key: "notifications", summary: `${fill(copy.sections.notifications.summary, count)}${digest ? ` · ${copy.digestOn}` : ""}` },
    { key: "data", summary: copy.sections.data.summary },
  ];

  return (
    <div className="flex flex-col gap-lg px-inset-md pt-inset-lg pb-12 lg:px-8 lg:pt-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-title-lg font-title">{copy.title}</h1>
        <p className="max-w-180 text-caption text-muted-foreground">{copy.venueIntro}</p>
      </header>

      <div className="flex items-start gap-xl">
        <nav aria-label={copy.sectionsLabel} className="sticky top-8 hidden w-55 shrink-0 lg:block">
          <ul className="flex flex-col gap-1">
            {sections.map((s) => {
              const Icon = sectionIcons[s.key];
              return (
                <li key={s.key}>
                  <a href={`#settings-${s.key}`} className="flex items-center gap-sm rounded-card px-3 py-2.5 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-label">{copy.sections[s.key].title}</span>
                      <span className="truncate text-caption text-muted-foreground">{s.summary}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex max-w-180 min-w-0 flex-1 flex-col gap-10">
          <section aria-labelledby="settings-account" className="flex scroll-mt-8 flex-col gap-sm">
            <SectionHeading id="settings-account">{copy.sections.account.title}</SectionHeading>
            <AccountSection copy={copy} email={prefs.email} locale={locale} onLocaleChange={setLocale} />
          </section>

          <section aria-labelledby="settings-notifications" className="flex scroll-mt-8 flex-col gap-sm">
            <SectionHeading id="settings-notifications">{copy.sections.notifications.title}</SectionHeading>
            <NotificationSettings copy={copy} side="venue" muted={muted} onToggle={toggle} emailDigest={digest} onEmailDigestChange={setDigest} />
          </section>

          <section aria-labelledby="settings-data" className="flex scroll-mt-8 flex-col gap-sm">
            <SectionHeading id="settings-data">{copy.sections.data.title}</SectionHeading>
            <DataSection copy={copy} side="venue" name={venueName} affected={affected} />
          </section>
        </div>
      </div>
    </div>
  );
}
