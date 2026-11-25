import Link from "next/link";
import { BellIcon, ClipboardListIcon, MessageCircleIcon, NewspaperIcon, UserIcon, type LucideIcon } from "lucide-react";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";

export type ArtistNavKey = "calls" | "applications" | "inbox" | "profile";

const icons: Record<ArtistNavKey, LucideIcon> = {
  calls: NewspaperIcon,
  applications: ClipboardListIcon,
  inbox: MessageCircleIcon,
  profile: UserIcon,
};

type ArtistAppShellProps = {
  copy: ArtistAppCopy["shell"];
  active: ArtistNavKey;
  /** The act signed in: "The Low End". */
  actName: string;
  hrefs: Record<ArtistNavKey, string> & { notifications: string };
  /** Sections with something unread get a dot. */
  unread?: Partial<Record<ArtistNavKey | "notifications", boolean>>;
  /** Hide the phone tab bar (pages with their own bottom bar, like the Call page). */
  hideTabsOnPhone?: boolean;
  children: React.ReactNode;
};

const nav: ArtistNavKey[] = ["calls", "applications", "inbox", "profile"];

// The artist app's frame. Artists are on their phones first (Wonder: Artist Call Feed): a tab bar
// at the bottom. From md, a top bar instead (Wonder: Artist Desktop Feed): wordmark, the same four
// sections, Notifications and the act.
export function ArtistAppShell({ copy, active, actName, hrefs, unread = {}, hideTabsOnPhone, children }: ArtistAppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 hidden items-center gap-xl border-b bg-background px-inset-lg py-md md:flex">
        <span className="text-title-md font-strong tracking-tight text-primary">
          showtime
        </span>
        <nav aria-label={copy.main}>
          <ul className="flex items-center gap-lg">
            {nav.map((key) => (
              <li key={key}>
                <Link
                  href={hrefs[key]}
                  aria-current={key === active ? "page" : undefined}
                  className="flex items-center gap-1.5 text-body text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground"
                >
                  {copy.nav[key]}
                  {unread[key] ? <Dot label={copy.unread} /> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-md text-body">
          <Link href={hrefs.notifications} className="flex items-center gap-1.5 text-foreground hover:text-primary">
            <BellIcon aria-hidden className="size-4" />
            {copy.notifications}
            {unread.notifications ? <Dot label={copy.unread} /> : null}
          </Link>
          <span aria-hidden className="text-muted-foreground">·</span>
          <Link href={hrefs.profile} className="text-foreground hover:text-primary">
            {actName}
          </Link>
        </div>
      </header>

      <main className={hideTabsOnPhone ? "flex flex-1 flex-col" : "flex flex-1 flex-col pb-20 md:pb-0"}>{children}</main>

      {hideTabsOnPhone ? null : (
        <nav aria-label={copy.main} className="fixed inset-x-0 bottom-0 z-20 border-t bg-background md:hidden">
          <ul className="grid grid-cols-4">
            {nav.map((key) => {
              const Icon = icons[key];
              return (
                <li key={key}>
                  <Link
                    href={hrefs[key]}
                    aria-current={key === active ? "page" : undefined}
                    className="relative flex flex-col items-center gap-1 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-caption text-muted-foreground aria-[current=page]:text-primary"
                  >
                    <Icon aria-hidden className="size-5.5" />
                    {copy.nav[key]}
                    {unread[key] ? (
                      <span className="absolute top-2 left-[calc(50%+0.5rem)]">
                        <Dot label={copy.unread} />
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

function Dot({ label }: { label: string }) {
  return (
    <span className="block size-1.5 rounded-full bg-primary">
      <span className="sr-only">({label})</span>
    </span>
  );
}
