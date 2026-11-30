"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, ChevronRightIcon, ExternalLinkIcon, MapPinIcon, ShareIcon, TriangleAlertIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { VenuePageCopy } from "@/i18n/app/venue-page";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/showtime/avatar";
import { EmptyState } from "@/components/showtime/empty-state";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { SectionHeading } from "@/components/showtime/section-heading";
import { shortDate } from "./format";
import type { Tag } from "./types";

export type VenuePageData = {
  name: string;
  /** "Bar · Paris 12e", already formatted. */
  line: string;
  capacity?: number;
  description?: string;
  photos: string[];
  gigsOnShowtime: number;
  followed: boolean;
  /** Open Calls, soonest first. */
  calls: { id: string; date: string; doors: string; title: string; meta: string; pay?: string }[];
  /** Gear by category, with exact models where the venue added them. */
  equipment: { category: string; items: Tag[]; details?: string }[];
  /** Acts that played here lately (Gigs on Showtime). */
  recent: { name: string; photoSrc?: string; date: string; href?: string }[];
  address: string;
  /** "Métro Bastille". */
  transit?: string;
  links: { platform: string; url: string }[];
};

type VenuePageProps = {
  copy: VenuePageCopy;
  lang: Locale;
  venue: VenuePageData;
  /** The signed-in act's backline needs, to say what the venue has. */
  needs: Tag[];
  hrefs: { back: string; callBase: string };
  onFollow?: (following: boolean) => void;
};

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
const MAX_GROUPS = 5;

// A venue as artists see it (Wonder: Artist Venue Profile). Phone first. Photos first, then whether
// to bother: the venue's open Calls, and what's on its stage against the act's own needs (the same
// fit line as the Call page). The map is a static card that opens the phone's Maps app (decision
// log: no embedded map for one venue). Who played here lately shows the kind of night it is.
export function VenuePage({ copy: t, lang, venue, needs, hrefs, onFollow }: VenuePageProps) {
  const [following, setFollowing] = useState(venue.followed);
  const [photo, setPhoto] = useState(0);
  const [allGear, setAllGear] = useState(false);
  const venueSlugs = new Set(venue.equipment.flatMap((g) => g.items.map((i) => i.slug)));
  const has = needs.filter((n) => venueSlugs.has(n.slug));
  const missing = needs.filter((n) => !venueSlugs.has(n.slug));
  const missingList = new Intl.ListFormat(lang, { type: "conjunction" }).format(missing.map((m) => m.label.toLowerCase()));
  const itemCount = venue.equipment.reduce((n, g) => n + g.items.length, 0);
  const groups = allGear ? venue.equipment : venue.equipment.slice(0, MAX_GROUPS);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.address)}`;

  async function share() {
    const data = { title: venue.name, url: window.location.href };
    if (navigator.share) await navigator.share(data).catch(() => {});
    else await navigator.clipboard?.writeText(data.url);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col pb-xl md:py-xl">
      <div className="relative">
        {venue.photos.length ? (
          // Focusable so the photos can be scrolled with the arrow keys too.
          <ul
            aria-label={venue.name}
            tabIndex={0}
            className="flex h-72 snap-x snap-mandatory overflow-x-auto outline-none [scrollbar-width:none] focus-visible:ring-[3px] focus-visible:ring-ring/50 md:rounded-card"
            onScroll={(e) => setPhoto(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          >
            {venue.photos.map((src, i) => (
              <li key={src} className="w-full shrink-0 snap-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={fill(t.photo, { n: i + 1, total: venue.photos.length })} className="h-full w-full object-cover" />
              </li>
            ))}
          </ul>
        ) : (
          <div aria-hidden className="h-72 w-full bg-secondary md:rounded-card" />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-inset-md">
          <Link href={hrefs.back} aria-label={t.back} className="pointer-events-auto flex size-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70">
            <ArrowLeftIcon aria-hidden className="size-5" />
          </Link>
          <button type="button" onClick={share} aria-label={t.share} className="pointer-events-auto flex size-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70">
            <ShareIcon aria-hidden className="size-4.5" />
          </button>
        </div>
        {venue.photos.length > 1 ? (
          <span aria-hidden className="absolute right-inset-md bottom-inset-md rounded-full bg-black/60 px-2.5 py-1 text-caption text-white tabular-nums">
            {photo + 1} / {venue.photos.length}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-xl px-inset-md pt-md md:px-0">
        <header className="flex flex-col gap-sm">
          <div className="flex items-start justify-between gap-md">
            <div className="flex flex-col gap-1">
              <h1 className="text-display-sm font-title">{venue.name}</h1>
              <p className="text-label text-muted-foreground">{[venue.line, venue.capacity ? fill(t.capacity, { n: venue.capacity }) : null].filter(Boolean).join(" · ")}</p>
            </div>
            <Button
              variant={following ? "outline" : "secondary"}
              aria-pressed={following}
              className="shrink-0 rounded-full"
              onClick={() => {
                setFollowing(!following);
                onFollow?.(!following);
              }}
            >
              {following ? t.following : t.follow}
            </Button>
          </div>
          {venue.description ? <p className="text-body leading-relaxed">{venue.description}</p> : null}
          <dl className="grid grid-cols-2 gap-sm pt-sm">
            {[
              [venue.gigsOnShowtime, plural(t.stats.gigs, venue.gigsOnShowtime)],
              [venue.calls.length, plural(t.stats.openCalls, venue.calls.length)],
            ].map(([n, label]) => (
              <div key={String(label)} className="flex flex-col-reverse gap-0.5 rounded-card bg-card p-inset-md">
                <dt className="text-caption text-muted-foreground">{label}</dt>
                <dd className="text-title-sm font-title tabular-nums">{n}</dd>
              </div>
            ))}
          </dl>
        </header>

        <section aria-labelledby="venue-calls" className="flex flex-col gap-sm">
          <SectionHeading id="venue-calls">{t.openCalls}</SectionHeading>
          {venue.calls.length ? (
            <ListCard aria-labelledby="venue-calls">
              {venue.calls.map((c) => (
                <ListCardItem key={c.id} href={`${hrefs.callBase}/${c.id}`}>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-caption font-title text-primary">
                      {shortDate(c.date, lang)} · {c.doors}
                    </span>
                    <span className="truncate font-title">{c.title}</span>
                    <span className="truncate text-caption text-muted-foreground">{c.meta}</span>
                  </span>
                  {c.pay ? <span className="shrink-0 font-title tabular-nums">{c.pay}</span> : null}
                  <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </ListCardItem>
              ))}
            </ListCard>
          ) : (
            <EmptyState size="inline" className="py-0">
              {t.noOpenCalls}
            </EmptyState>
          )}
        </section>

        {venue.equipment.length ? (
          <section aria-labelledby="venue-stage" className="flex flex-col gap-sm">
            <SectionHeading
              id="venue-stage"
              trailing={
                venue.equipment.length > MAX_GROUPS ? (
                  <button type="button" onClick={() => setAllGear(!allGear)} aria-expanded={allGear} className="text-label font-title text-primary hover:underline">
                    {allGear ? t.fewerItems : fill(t.allItems, { n: itemCount })}
                  </button>
                ) : undefined
              }
            >
              {t.onStage}
            </SectionHeading>
            {needs.length ? (
              <Notice tone={missing.length ? "warning" : "success"} icon={missing.length ? <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" /> : <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />}>
                {!missing.length ? plural(t.fitAll, needs.length, { total: needs.length }) : has.length ? fill(t.fitSome, { n: has.length, total: needs.length, missing: missingList }) : fill(t.fitNone, { total: needs.length, missing: missingList })}
              </Notice>
            ) : null}
            <dl className="flex flex-col divide-y rounded-card bg-card">
              {groups.map((g) => (
                <div key={g.category} className="flex items-start justify-between gap-md px-inset-md py-3">
                  <dt className="text-label">{g.category}</dt>
                  <dd className="text-right text-label text-muted-foreground">{g.details ?? g.items.map((i) => i.label).join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {venue.recent.length ? (
          <section aria-labelledby="venue-recent" className="flex flex-col gap-sm">
            <SectionHeading id="venue-recent">{t.recent}</SectionHeading>
            <ul aria-labelledby="venue-recent" tabIndex={0} className="-mx-inset-md flex gap-md overflow-x-auto px-inset-md outline-none [scrollbar-width:none] focus-visible:ring-[3px] focus-visible:ring-ring/50 md:mx-0 md:px-0">
              {venue.recent.map((act) => {
                const body = (
                  <>
                    <Avatar kind="act" size="xl" name={act.name} src={act.photoSrc} className="size-16" />
                    <span className="max-w-20 truncate text-label">{act.name}</span>
                    <span className="text-caption text-muted-foreground">{shortDate(act.date, lang).replace(/^\S+ /, "")}</span>
                  </>
                );
                return (
                  <li key={act.name + act.date} className="shrink-0">
                    {act.href ? (
                      <Link href={act.href} className="flex flex-col items-center gap-1 rounded-card p-1 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
                        {body}
                      </Link>
                    ) : (
                      <div className="flex flex-col items-center gap-1 p-1">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="venue-where" className="flex flex-col gap-sm">
          <SectionHeading id="venue-where">{t.where}</SectionHeading>
          <a href={maps} target="_blank" rel="noreferrer" className="relative flex h-36 items-end justify-end overflow-hidden rounded-card bg-secondary p-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,transparent_47%,var(--color-border)_47%,var(--color-border)_53%,transparent_53%),linear-gradient(0deg,transparent_47%,var(--color-border)_47%,var(--color-border)_53%,transparent_53%)] bg-[length:40%_100%,100%_40%] bg-center bg-no-repeat" />
            <span aria-hidden className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <MapPinIcon className="size-4.5" />
            </span>
            <span className="relative flex items-center gap-1.5 rounded-sm bg-background px-2.5 py-1 text-caption">
              {t.openInMaps}
              <ExternalLinkIcon aria-hidden className="size-3" />
              <span className="sr-only">{t.newTab}</span>
            </span>
          </a>
          <p className="text-label text-muted-foreground">{[venue.address, venue.transit].filter(Boolean).join(" · ")}</p>
        </section>

        {venue.links.length ? (
          <section aria-labelledby="venue-links" className="flex flex-col gap-sm">
            <SectionHeading id="venue-links">{t.links}</SectionHeading>
            <ul className="flex flex-wrap gap-x-lg gap-y-2">
              {venue.links.map((l) => (
                <li key={l.url + l.platform}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-body underline underline-offset-4 hover:text-primary">
                    {l.platform}
                    <span className="sr-only"> {t.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
