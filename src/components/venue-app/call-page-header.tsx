import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { StatusBadge, type AvailabilityStatus } from "@/components/showtime/status-badge";
import { cn } from "@/lib/utils";

export type CallTab = "overview" | "applicants" | "messages" | "communication";

type CallPageHeaderProps = {
  lang: Locale;
  title: string;
  status: AvailabilityStatus;
  /** "Tue 15 September · Doors 20:00 · Rock, Indie · Fixed rate €100", already formatted. */
  subtitle: string;
  current: CallTab;
  /** communication: its own tab (round 2026-12-15-3, decided 15 Dec 2026); left out, no such tab. */
  tabs: Record<Exclude<CallTab, "communication">, { href: string; count?: number }> & { communication?: { href: string; count?: number } };
  copy: { label: string; overview: string; applicants: string; messages: string; communication?: string; newCount: string };
  /** On the right: the lineup bars and Edit Call (Applicants), Preview as an act and Edit Call (Overview).
   *  Hidden on phones, where the page repeats them at its end (Wonder: Venue Mobile Gig Page). */
  actions?: React.ReactNode;
  /** Phones: the way back, "‹ Calendar". */
  back?: { href: string; label: string };
};

// The top of a Call's page for the venue (Wonder: Venue Desktop Gig Page / Applicant Review / Gig
// Messages; decision 21 Nov 2026: Overview, Applicants and Messages are tabs of one Call page, Luma).
// The tabs are links: each is its own address, so it can be shared and opened from a notification.
export function CallPageHeader({ lang, title, status, subtitle, current, tabs, copy: t, actions, back }: CallPageHeaderProps) {
  return (
    <>
      <header className="flex flex-col justify-between gap-md px-inset-md pt-4 pb-5 md:flex-row md:items-end md:px-inset-lg md:pt-8">
        <div className="flex flex-col gap-2">
          {back ? (
            <Link href={back.href} className="-ml-1 flex w-fit items-center gap-1 text-label text-muted-foreground hover:text-foreground md:hidden">
              <ChevronLeftIcon aria-hidden className="size-4" />
              {back.label}
            </Link>
          ) : null}
          <div className="flex flex-wrap items-center gap-sm">
            <h1 className="text-display-sm font-title">{title}</h1>
            <StatusBadge group="availability" status={status} lang={lang} />
          </div>
          <p className="text-body text-muted-foreground">{subtitle}</p>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-md max-md:hidden">{actions}</div> : null}
      </header>

      <nav aria-label={t.label} className="flex items-end gap-lg border-b px-inset-md md:px-inset-lg">
        {(["overview", "communication", "applicants", "messages"] as const).map((key) => {
          const tab = tabs[key];
          return tab ? (
            <PageTab key={key} href={tab.href} current={key === current} count={tab.count} countLabel={t.newCount}>
              {t[key]}
            </PageTab>
          ) : null;
        })}
      </nav>
    </>
  );
}

function PageTab({ href, current, count, countLabel, children }: { href: string; current?: boolean; count?: number; countLabel?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "-mb-px flex items-center gap-2 border-b-2 border-transparent pb-3 text-body font-title text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-[current=page]:border-primary aria-[current=page]:text-foreground",
      )}
    >
      {children}
      {count ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption font-title text-primary-foreground">
          {count}
          <span className="sr-only"> ({(countLabel ?? "{n}").replace("{n}", String(count))})</span>
        </span>
      ) : null}
    </Link>
  );
}
