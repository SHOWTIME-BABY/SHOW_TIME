import Link from "next/link";
import { BellIcon, Building2Icon, CalendarDaysIcon, MessageCircleIcon, SettingsIcon, UsersIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/showtime/avatar";
import { AppLogo } from "@/components/showtime/app-logo";
import { WaitingOnYou, type WaitingItem, type WaitingOnYouCopy } from "@/components/showtime/waiting-on-you";

export type VenueNavKey = "calendar" | "applicants" | "inbox" | "profile";

export type VenueAppCopy = {
  nav: Record<VenueNavKey, string> & { settings: string; notifications: string; main: string };
  /** Shorter labels for the phone tab bar ("Venue" for "Venue profile"). */
  tabs?: Partial<Record<VenueNavKey, string>>;
  /** "{n} new" for the badges' screen-reader text. */
  newCount: string;
};

type VenueAppShellProps = {
  copy: VenueAppCopy;
  /** settings: the Settings page (no tab lit on phones except Venue, where Settings is reached). */
  active: VenueNavKey | "settings";
  venue: { name: string; details: string; coverSrc?: string };
  /** Unread counts shown as badges. */
  counts?: Partial<Record<VenueNavKey, number>>;
  hrefs: Record<VenueNavKey, string> & { settings: string };
  /** Icons only (Wonder: Sidebar Navigation Compact), for screens with a list beside the menu. */
  compact?: boolean;
  /** "Waiting on you": what only the venue can move forward. Shown under the menu. */
  waiting?: { copy: WaitingOnYouCopy; items: WaitingItem[]; notificationsHref: string };
  /** The bell with its Notifications panel (VenueNotifications). Without it, the bell links to Settings. */
  bell?: React.ReactNode;
  /** A second column after the menu, such as the Calls rail. */
  rail?: React.ReactNode;
  /** Phones: hide the top bar and tab bar (a full-screen step, such as a conversation). */
  hidePhoneChrome?: boolean;
  children: React.ReactNode;
};

const icons: Record<VenueNavKey, LucideIcon> = {
  calendar: CalendarDaysIcon,
  applicants: UsersIcon,
  inbox: MessageCircleIcon,
  profile: Building2Icon,
};

// The venue app's frame (Wonder: Sidebar Navigation on the Venue Desktop screens): wordmark and
// notifications, the venue, the four sections with unread counts, Settings at the bottom.
// Below lg (Wonder: Venue Mobile screens) the sidebar gives way to a top bar (logo, Waiting on you,
// the bell) and a tab bar at the bottom with the four sections.
export function VenueAppShell({ copy, active, venue, counts = {}, hrefs, compact, waiting, bell, rail, hidePhoneChrome, children }: VenueAppShellProps) {
  const nav: VenueNavKey[] = ["calendar", "applicants", "inbox", "profile"];

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {compact ? (
        <CompactMenu copy={copy} active={active} venue={venue} counts={counts} hrefs={hrefs} waiting={waiting} bell={bell} />
      ) : (
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-lg border-r p-inset-md lg:flex">
        <div className="flex items-center justify-between">
          <AppLogo layout="stacked" />
          {bell ?? (
            <Link href={hrefs.settings} aria-label={copy.nav.notifications} className="rounded-md p-2 text-muted-foreground hover:bg-overlay-hover hover:text-foreground">
              <BellIcon aria-hidden className="size-5" />
            </Link>
          )}
        </div>

        <Link href={hrefs.profile} className="flex items-center gap-sm rounded-card border p-inset-sm hover:bg-overlay-hover">
          <Avatar kind="venue" name={venue.name} src={venue.coverSrc} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label font-title">{venue.name}</span>
            <span className="truncate text-caption text-muted-foreground">{venue.details}</span>
          </span>
        </Link>

        <nav aria-label={copy.nav.main}>
          <ul className="flex flex-col gap-xs">
            {nav.map((key) => {
              const Icon = icons[key];
              const count = counts[key];
              return (
                <li key={key}>
                  <Link
                    href={hrefs[key]}
                    aria-current={key === active ? "page" : undefined}
                    className="flex items-center gap-sm rounded-md px-3 py-2 text-label text-muted-foreground hover:bg-overlay-hover hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:font-title aria-[current=page]:text-foreground"
                  >
                    <Icon aria-hidden className="size-4.5" />
                    <span className="flex-1">{copy.nav[key]}</span>
                    {count ? (
                      <span className="rounded-full bg-primary px-1.5 text-caption font-title text-primary-foreground">
                        {count}
                        <span className="sr-only"> ({copy.newCount.replace("{n}", String(count))})</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {waiting ? <WaitingOnYou trigger="card" {...waiting} /> : null}

        <Link
          href={hrefs.settings}
          aria-current={active === "settings" ? "page" : undefined}
          className="mt-auto flex items-center gap-sm rounded-md px-3 py-2 text-label text-muted-foreground hover:bg-overlay-hover hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground [&[aria-current=page]>svg]:text-primary"
        >
          <SettingsIcon aria-hidden className="size-4.5" />
          {copy.nav.settings}
        </Link>
      </aside>
      )}
      {rail}

      {hidePhoneChrome ? null : (
        <header className="flex items-center justify-between gap-sm border-b px-inset-md py-2 lg:hidden">
          <AppLogo layout="stacked" />
          <div className="flex items-center gap-2">
            {waiting ? <WaitingOnYou trigger="phone" {...waiting} /> : null}
            {active === "profile" || active === "settings" ? (
              <Link
                href={hrefs.settings}
                aria-label={copy.nav.settings}
                aria-current={active === "settings" ? "page" : undefined}
                className="rounded-md p-2 text-muted-foreground hover:bg-overlay-hover hover:text-foreground aria-[current=page]:text-primary"
              >
                <SettingsIcon aria-hidden className="size-5" />
              </Link>
            ) : null}
            {bell ?? (
              <Link href={hrefs.settings} aria-label={copy.nav.notifications} className="rounded-md p-2 text-muted-foreground hover:bg-overlay-hover hover:text-foreground">
                <BellIcon aria-hidden className="size-5" />
              </Link>
            )}
          </div>
        </header>
      )}

      <div className={cn("flex min-w-0 flex-1 flex-col", !hidePhoneChrome && "max-lg:pb-16")}>{children}</div>

      {hidePhoneChrome ? null : (
        <nav aria-label={copy.nav.main} className="fixed inset-x-0 bottom-0 z-30 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="grid grid-cols-4">
            {nav.map((key) => {
              const Icon = icons[key];
              const count = counts[key];
              return (
                <li key={key}>
                  <Link
                    href={hrefs[key]}
                    aria-current={key === active || (key === "profile" && active === "settings") ? "page" : undefined}
                    className="relative flex h-16 flex-col items-center justify-center gap-1 text-caption text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:text-primary"
                  >
                    <Icon aria-hidden className="size-5" />
                    {copy.tabs?.[key] ?? copy.nav[key]}
                    {count ? (
                      <span className="absolute top-2.5 left-[calc(50%+0.5rem)] size-2 rounded-full bg-primary">
                        <span className="sr-only"> ({copy.newCount.replace("{n}", String(count))})</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

// Icons only, names for screen readers, a dot for unread counts.
function CompactMenu({ copy, active, venue, counts = {}, hrefs, waiting, bell }: Omit<VenueAppShellProps, "children" | "compact" | "rail">) {
  const nav: VenueNavKey[] = ["calendar", "applicants", "inbox", "profile"];
  return (
    <aside className="sticky top-0 hidden h-dvh w-18 shrink-0 flex-col items-center gap-lg border-r py-inset-md lg:flex">
      <AppLogo layout="icon" />
      {bell ?? (
        <Link href={hrefs.settings} aria-label={copy.nav.notifications} className="rounded-md p-2 text-muted-foreground hover:bg-overlay-hover hover:text-foreground">
          <BellIcon aria-hidden className="size-5" />
        </Link>
      )}
      <Link href={hrefs.profile} aria-label={venue.name} className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        <Avatar kind="venue" size="xs" name={venue.name} src={venue.coverSrc} />
      </Link>
      <nav aria-label={copy.nav.main}>
        <ul className="flex flex-col gap-xs">
          {nav.map((key) => {
            const Icon = icons[key];
            const count = counts[key];
            return (
              <li key={key}>
                <Link
                  href={hrefs[key]}
                  aria-current={key === active ? "page" : undefined}
                  className="relative flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-overlay-hover hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
                >
                  <Icon aria-hidden className="size-4.5" />
                  <span className="sr-only">{copy.nav[key]}</span>
                  {count ? (
                    <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary">
                      <span className="sr-only"> ({copy.newCount.replace("{n}", String(count))})</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {waiting ? (
        <div className="flex w-full flex-col items-center border-t pt-lg">
          <WaitingOnYou trigger="button" {...waiting} />
        </div>
      ) : null}
      <Link href={hrefs.settings} className="mt-auto flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-overlay-hover hover:text-foreground">
        <SettingsIcon aria-hidden className="size-4.5" />
        <span className="sr-only">{copy.nav.settings}</span>
      </Link>
    </aside>
  );
}
