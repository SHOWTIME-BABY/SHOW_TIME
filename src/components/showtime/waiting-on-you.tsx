"use client";

import { useId } from "react";
import Link from "next/link";
import { ChevronRightIcon, ClockIcon, InboxIcon, ListChecksIcon, MessageCircleIcon, UserCheckIcon, UsersIcon, XIcon, type LucideIcon } from "lucide-react";
import { GroupHeading } from "@/components/showtime/group-heading";
import { EmptyState } from "@/components/showtime/empty-state";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover as PopoverPrimitive } from "radix-ui";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type WaitingGroup = "urgent" | "review" | "reply";
export type WaitingKind = "artist_confirmed" | "closing_soon" | "new_applications" | "open_slot" | "message";

export type WaitingItem = {
  id: string;
  group: WaitingGroup;
  kind: WaitingKind;
  /** "The Low End confirmed on their side", already translated. */
  title: string;
  /** Short version for the sidebar card: "The Low End confirmed". */
  shortTitle: string;
  /** "Indie concert · Tue 15 Sept" */
  call: string;
  /** Short line for the sidebar card: "Indie concert · your turn". */
  shortLine: string;
  /** What to do or why: "Confirm to add them to the bill." */
  detail: string;
  /** One or two links; the first marked primary is the main one. */
  actions: { label: string; href: string; primary?: boolean }[];
};

export type WaitingOnYouCopy = {
  title: string;
  intro: string;
  groups: Record<WaitingGroup, string>;
  footer: string;
  openNotifications: string;
  seeAll: string;
  close: string;
  empty: string;
};

const icons: Record<WaitingKind, LucideIcon> = {
  artist_confirmed: UserCheckIcon,
  closing_soon: ClockIcon,
  new_applications: InboxIcon,
  open_slot: UsersIcon,
  message: MessageCircleIcon,
};

type WaitingOnYouProps = {
  copy: WaitingOnYouCopy;
  items: WaitingItem[];
  notificationsHref: string;
  /** card = the full sidebar's summary (two items + "See all"); button = the icon in the compact
   *  sidebar; phone = the same icon in the phone top bar, opening the list full screen. */
  trigger: "card" | "button" | "phone";
};

// Things only the venue can move forward (Wonder: Waiting On You Card / Compact / Panel), grouped
// Urgent / Review / Reply. Each leaves the list once done; news (a new follower…) goes to
// Notifications instead. The panel opens beside the sidebar; on phones it fills the screen.
export function WaitingOnYou({ copy: t, items, notificationsHref, trigger }: WaitingOnYouProps) {
  const count = items.length;
  const label = `${t.title}: ${count}`;
  const titleId = useId();

  if (trigger === "phone") {
    // Phones (Wonder: Venue Mobile Waiting On You): the list fills the screen, Close at the top.
    return (
      <Dialog>
        <DialogTrigger asChild>
          <IconTrigger label={label} count={count} />
        </DialogTrigger>
        <DialogContent showCloseButton={false} aria-labelledby={titleId} aria-describedby={undefined} className="inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 p-0 sm:max-w-none">
          <PanelBody
            copy={t}
            items={items}
            notificationsHref={notificationsHref}
            titleId={titleId}
            close={
              <DialogClose asChild>
                <Button variant="ghost" className="shrink-0 text-muted-foreground">
                  {t.close}
                </Button>
              </DialogClose>
            }
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover>
      {trigger === "button" ? (
        <PopoverTrigger asChild>
          <IconTrigger label={label} count={count} />
        </PopoverTrigger>
      ) : (
        <section aria-label={t.title} className="flex flex-col gap-2 rounded-card border p-3">
          <h2 className="flex items-center justify-between text-body font-title">
            {t.title}
            {count ? <span className="flex size-5 items-center justify-center rounded-full bg-primary text-caption font-title text-primary-foreground">{count}</span> : null}
          </h2>
          {count ? (
            <ul className="flex flex-col gap-2">
              {items.slice(0, 2).map((item) => {
                const Icon = icons[item.kind];
                const main = item.actions.find((a) => a.primary) ?? item.actions[0];
                return (
                  <li key={item.id}>
                    <Link href={main.href} className="flex items-start gap-2 rounded-md bg-card p-2.5 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
                      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-label font-title">{item.shortTitle}</span>
                        <span className="truncate text-caption text-muted-foreground">{item.shortLine}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-caption text-muted-foreground">{t.empty}</p>
          )}
          {count ? (
            <PopoverTrigger asChild>
              <button type="button" className="flex items-center justify-between rounded-md px-1 py-1 text-label font-title text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
                {t.seeAll.replace("{n}", String(count))}
                <ChevronRightIcon aria-hidden className="size-4" />
              </button>
            </PopoverTrigger>
          ) : null}
        </section>
      )}

      <PopoverContent aria-labelledby={titleId} side="right" align="start" sideOffset={12} className="flex max-h-[calc(100dvh-2rem)] w-110 flex-col gap-0 overflow-hidden rounded-card p-0">
        <PanelBody
          copy={t}
          items={items}
          notificationsHref={notificationsHref}
          titleId={titleId}
          close={
            <PopoverPrimitive.Close asChild>
              <Button variant="outline" size="icon" aria-label={t.close} className="shrink-0 rounded-full">
                <XIcon aria-hidden />
              </Button>
            </PopoverPrimitive.Close>
          }
        />
      </PopoverContent>
    </Popover>
  );
}

// The checklist icon with the count, for the compact sidebar and the phone top bar.
function IconTrigger({ label, count, ...props }: { label: string; count: number } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      className="relative flex size-10 items-center justify-center rounded-md border text-muted-foreground outline-none hover:bg-overlay-hover hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-secondary data-[state=open]:text-foreground"
      {...props}
    >
      <ListChecksIcon aria-hidden className="size-4.5" />
      {count ? (
        <span aria-hidden className="absolute -top-1.5 -right-1.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-caption font-title text-primary-foreground">
          {count}
        </span>
      ) : null}
    </button>
  );
}

// The list itself, grouped Urgent / Review / Reply, shared by the popover and the phone screen.
function PanelBody({ copy: t, items, notificationsHref, titleId, close }: { copy: WaitingOnYouCopy; items: WaitingItem[]; notificationsHref: string; titleId: string; close: React.ReactNode }) {
  const count = items.length;
  return (
    <>
      <div className="flex items-start justify-between gap-md border-b p-inset-md">
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="flex items-center gap-2 text-title-sm font-title">
          {t.title}
          {count ? <span className="flex size-6 items-center justify-center rounded-full bg-primary text-label font-title text-primary-foreground">{count}</span> : null}
        </h2>
        <p className="text-label text-muted-foreground">{t.intro}</p>
      </div>
      {close}
    </div>

    <div className="flex flex-col gap-md overflow-y-auto p-inset-md">
      {count === 0 ? <EmptyState size="inline" className="py-0">{t.empty}</EmptyState> : null}
      {(["urgent", "review", "reply"] as const).map((group) => {
        const list = items.filter((item) => item.group === group);
        if (!list.length) return null;
        return (
          <section key={group} aria-labelledby={`waiting-${group}`} className="flex flex-col gap-md">
            <GroupHeading as="h3" id={`waiting-${group}`}>
              {t.groups[group]}
            </GroupHeading>
            <ul className="flex flex-col gap-lg">
              {list.map((item) => (
                <li key={item.id} className="flex items-start gap-sm max-sm:flex-wrap">
                  <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-body font-title">{item.title}</p>
                    <p className="text-label text-muted-foreground">{item.call}</p>
                    <p className="text-label text-muted-foreground">{item.detail}</p>
                  </div>
                  <div className="flex shrink-0 gap-2 max-sm:w-full max-sm:pl-4">
                    {item.actions.map((action) => (
                      <Button key={action.label} asChild variant={action.primary ? "default" : "outline"}>
                        <Link href={action.href} className={cn(!action.primary && "text-foreground")}>
                          {action.label}
                        </Link>
                      </Button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>

    <div className="flex items-center justify-between gap-md border-t p-inset-md text-label">
      <span className="text-muted-foreground">{t.footer}</span>
      <Link href={notificationsHref} className="shrink-0 font-title text-primary hover:underline">
        {t.openNotifications}
      </Link>
    </div>
    </>
  );
}
