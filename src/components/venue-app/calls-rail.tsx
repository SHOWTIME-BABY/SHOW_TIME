"use client";

import { useState } from "react";
import Link from "next/link";
import { PlusIcon, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/showtime/empty-state";
import { GroupHeading } from "@/components/showtime/group-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ApplicantsCopy } from "@/i18n/app/applicants";

export type RailCall = {
  id: string;
  /** The Call's title, or its genres when it has none (data model). */
  title: string;
  /** "Sat 12" */
  day: string;
  /** Month heading the Call is listed under: "September". */
  month: string;
  /** "2 pending", "1 of 3 confirmed", "Lineup complete", already translated. */
  line: string;
  /** Applications the venue hasn't opened. */
  newCount?: number;
  past?: boolean;
  href: string;
};

type CallsRailProps = {
  copy: ApplicantsCopy["rail"];
  calls: RailCall[];
  activeId?: string;
  newCallHref: string;
};

// The venue's Calls beside a Call's pages (Wonder: Calls Rail): Upcoming / Past, a search, rows
// grouped by month with what's going on and a count of new applications.
export function CallsRail({ copy: t, calls, activeId, newCallHref }: CallsRailProps) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const shown = (past: boolean) => calls.filter((c) => !!c.past === past && (!words || c.title.toLowerCase().includes(words)));
  const upcoming = calls.filter((c) => !c.past).length;

  return (
    <aside aria-label={t.title} className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col gap-md overflow-y-auto border-r p-inset-md xl:flex">
      <div className="flex items-center justify-between">
        <h2 className="text-title-sm font-title">{t.title}</h2>
        <Link href={newCallHref} aria-label={t.newCall} className="rounded-md p-2 text-muted-foreground hover:bg-overlay-hover hover:text-foreground">
          <PlusIcon aria-hidden className="size-4" />
        </Link>
      </div>

      <div className="relative">
        <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} className="h-9 pl-8 text-label" />
      </div>

      <Tabs defaultValue="upcoming" className="gap-md">
        <TabsList className="w-full">
          <TabsTrigger value="upcoming">
            {t.upcoming} {upcoming}
          </TabsTrigger>
          <TabsTrigger value="past">{t.past}</TabsTrigger>
        </TabsList>
        {(["upcoming", "past"] as const).map((tab) => {
          const list = shown(tab === "past");
          const months = [...new Set(list.map((c) => c.month))];
          return (
            <TabsContent key={tab} value={tab} className="flex flex-col gap-md">
              {list.length === 0 ? <EmptyState size="inline" className="py-0">{t.noMatch}</EmptyState> : null}
              {months.map((month) => (
                <section key={month} aria-label={month} className="flex flex-col gap-1">
                  <GroupHeading as="h3" className="px-2">
                    {month}
                  </GroupHeading>
                  <ul className="flex flex-col gap-1">
                    {list
                      .filter((c) => c.month === month)
                      .map((c) => (
                        <li key={c.id}>
                          <Link
                            href={c.href}
                            aria-current={c.id === activeId ? "page" : undefined}
                            className="flex items-center gap-sm rounded-md px-2 py-2 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-secondary"
                          >
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="truncate text-label font-title">{c.title}</span>
                              <span className="truncate text-caption text-muted-foreground">
                                {c.day} · {c.line}
                              </span>
                            </span>
                            {c.newCount ? (
                              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-title text-primary-foreground">
                                {c.newCount}
                                <span className="sr-only"> ({t.newCount.replace("{n}", String(c.newCount))})</span>
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </TabsContent>
          );
        })}
      </Tabs>
    </aside>
  );
}
