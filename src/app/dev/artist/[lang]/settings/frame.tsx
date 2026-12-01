import type { Locale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";

// The artist app frame for the Settings screens: under Profile, without the phone tab bar (each
// screen has its back button, like Notifications).
export function SettingsFrame({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const base = `/dev/artist/${lang}`;
  return (
    <ArtistAppShell
      copy={artistAppCopy(lang).shell}
      active="profile"
      actName="The Low End"
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ inbox: true }}
      hideTabsOnPhone
    >
      {children}
    </ArtistAppShell>
  );
}
