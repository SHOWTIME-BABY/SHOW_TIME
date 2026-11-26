"use client";

import { useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { ChevronRightIcon, EyeIcon, FileTextIcon, PlayIcon, SettingsIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { plural } from "@/i18n/app/venue-app";
import { applicantsCopy } from "@/i18n/app/applicants";
import { ApplicantDetail } from "@/components/applicants/applicant-detail";
import { fill } from "./format";
import type { ArtistProfileView } from "./types";

type ArtistProfileProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  profile: ArtistProfileView;
  /** Gigs booked on Showtime (accepted applications), any order. */
  gigs: { id: string; venueName: string; date: string; href: string }[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  hrefs: { edit: string; settings: string };
};

const providers = { spotify: "Spotify", soundcloud: "SoundCloud", bandcamp: "Bandcamp", youtube: "YouTube", vimeo: "Vimeo" };

// The act's own profile (Wonder: Artist Profile; benchmark artists.md §1: Shazam's song rows with
// a source, DICE's dates on the profile). Photo, name, size and city, genres, bio; then Music,
// Videos, Lineup, what they need on site with the technical rider, Gigs and Links. "See as a venue"
// shows the venue's own applicant view of the act (ApplicantDetail), as when the act applies
// (decision 25 Nov 2026).
export function ArtistProfile({ copy, lang, profile, gigs, today, hrefs }: ArtistProfileProps) {
  const t = copy.profile;
  const [asVenue, setAsVenue] = useState(false);
  const people = profile.lineup.reduce((n, row) => n + row.count, 0);
  const size = fill(t.size[String(people) as keyof typeof t.size] ?? t.size.other, { n: people });
  const upcoming = gigs.filter((g) => g.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const played = gigs.filter((g) => g.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const longDay = (iso: string) => format(parseISO(iso), "EEE d MMM yyyy", { locale: lang === "fr" ? fr : enGB });

  if (asVenue) {
    const venueCopy = applicantsCopy(lang).detail;
    const meta = [profile.genres.slice(0, 2).map((g) => g.label).join(", "), size].filter(Boolean).join(" · ");
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-lg px-inset-md py-inset-md md:px-inset-lg md:py-xl">
        <div role="status" className="flex flex-wrap items-center justify-between gap-sm rounded-card border border-primary/40 px-4 py-3">
          <p className="flex items-start gap-2 text-label text-primary">
            <EyeIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t.venueView}
          </p>
          <Button size="sm" variant="outline" onClick={() => setAsVenue(false)}>
            {t.backToMine}
          </Button>
        </div>
        <h1 className="sr-only">{profile.actName}</h1>
        <ApplicantDetail
          copy={venueCopy}
          meta={meta}
          fit={[]}
          application={{
            id: "preview",
            status: "pending",
            venueConfirmed: false,
            artistConfirmed: false,
            appliedAt: new Date().toISOString(),
            performingAs: "full_band",
            lineup: profile.lineup,
            artist: {
              name: profile.actName,
              photos: profile.photos,
              genres: profile.genres,
              homeCity: profile.homeBase,
              previousGigs: [...gigs.filter((g) => g.date < today).map((g) => g.venueName), ...profile.previousGigs],
              musicEmbeds: profile.music.map(({ provider, url }) => ({ provider, url })),
              socialLinks: profile.socialLinks,
              backline: profile.backline,
            },
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-xl px-inset-md py-inset-md md:px-inset-lg md:py-xl">
      <div className="flex items-center justify-between">
        <h1 className="text-display-sm font-title">{t.title}</h1>
        <Button asChild variant="ghost" size="icon" aria-label={t.settings}>
          <Link href={hrefs.settings}>
            <SettingsIcon aria-hidden className="size-5" />
          </Link>
        </Button>
      </div>

      <section className="flex flex-col gap-md">
        {profile.photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photos[0]} alt="" className="aspect-[16/9] w-full rounded-card object-cover" />
        ) : null}
        <div className="flex flex-col gap-1">
          <h2 className="text-display-sm font-title">{profile.actName}</h2>
          <p className="text-body text-muted-foreground">
            {size} · {profile.homeBase}
          </p>
        </div>
        {profile.genres.length ? (
          <ul className="flex flex-wrap gap-2">
            {profile.genres.map((g) => (
              <li key={g.slug}>
                <Badge variant="secondary" className="font-mono">
                  {g.label}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
        {profile.bio ? <p className="text-body leading-relaxed">{profile.bio}</p> : null}
        <div className="grid grid-cols-2 gap-sm">
          <Button asChild variant="outline">
            <Link href={hrefs.edit}>{t.edit}</Link>
          </Button>
          <Button variant="outline" onClick={() => setAsVenue(true)}>
            {t.seeAsVenue}
          </Button>
        </div>
      </section>

      <Section title={t.music}>
        {profile.music.length ? (
          <ul className="flex flex-col divide-y rounded-card bg-card">
            {profile.music.map((m) => (
              <li key={m.url + m.title}>
                <a href={m.url} target="_blank" rel="noreferrer" className="flex items-center gap-sm px-inset-md py-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <PlayIcon className="size-4 fill-current" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-body">{m.title ?? fill(t.listen, { provider: providers[m.provider] })}</span>
                    <span className="text-caption text-muted-foreground">
                      {providers[m.provider]} <span className="sr-only">{t.newTab}</span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-card bg-card px-inset-md py-3 text-body text-muted-foreground">{t.emptyMusic}</p>
        )}
      </Section>

      {profile.videos.length ? (
        <Section title={t.videos}>
          {/* Thumbnails in a row you swipe (review 26 Nov 2026): they show the band live. */}
          <ul className="-mx-inset-md flex snap-x gap-sm overflow-x-auto px-inset-md [scrollbar-width:none] md:mx-0 md:px-0">
            {profile.videos.map((v) => {
              const thumb = videoThumbnail(v);
              return (
                <li key={v.url + v.title} className="w-64 flex-none snap-start">
                  <a href={v.url} target="_blank" rel="noreferrer" className="group flex flex-col gap-1.5 rounded-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span aria-hidden className="relative flex aspect-video items-center justify-center overflow-hidden rounded-card bg-gradient-to-br from-secondary to-muted">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumb} alt="" className="absolute inset-0 size-full object-cover" />
                      ) : null}
                      <span className="relative flex size-11 items-center justify-center rounded-full bg-background/80 group-hover:bg-background">
                        <PlayIcon className="size-4 fill-current" />
                      </span>
                    </span>
                    <span className="truncate text-body">{v.title ?? providers[v.provider]}</span>
                    <span className="text-caption text-muted-foreground">
                      {providers[v.provider]} <span className="sr-only">{t.newTab}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      <Section title={t.lineup} aside={plural(t.people, people)}>
        <ul className="flex flex-col divide-y rounded-card bg-card">
          {profile.lineup.map((row) => (
            <li key={row.instrument} className="flex items-center justify-between px-inset-md py-3 text-body">
              {row.instrument}
              <span className="text-muted-foreground tabular-nums">{row.count}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t.needs}>
        {profile.backline.length ? (
          <ul className="flex flex-wrap gap-2">
            {profile.backline.map((g) => (
              <li key={g.slug}>
                <Badge variant="secondary" className="font-mono">
                  {g.label}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body text-muted-foreground">{t.noNeeds}</p>
        )}
        {profile.technicalRiderUrl ? (
          <a href={profile.technicalRiderUrl} className="flex items-center gap-sm rounded-card bg-card px-inset-md py-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <FileTextIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <span className="flex flex-1 flex-col">
              <span className="text-body">{t.rider}</span>
              <span className="text-caption text-muted-foreground">{t.riderHint}</span>
            </span>
            <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
          </a>
        ) : null}
      </Section>

      {gigs.length || profile.previousGigs.length ? (
        <Section title={t.gigs}>
          {gigs.length ? (
            <ul className="flex flex-col divide-y rounded-card bg-card">
              {[...upcoming, ...played].map((g) => {
                const soon = g.date >= today;
                return (
                  <li key={g.id}>
                    <Link href={g.href} className="flex items-center justify-between gap-sm px-inset-md py-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
                      <span className="flex flex-col">
                        <span className="text-body">{g.venueName}</span>
                        <span className={soon ? "text-caption text-primary" : "text-caption text-muted-foreground"}>{longDay(g.date)}</span>
                      </span>
                      <span className="text-caption text-muted-foreground">{soon ? t.upcoming : t.played}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {profile.previousGigs.length ? (
            <p className="text-label text-muted-foreground">
              {t.before} {profile.previousGigs.join(", ")}
            </p>
          ) : null}
        </Section>
      ) : null}

      {profile.socialLinks.length ? (
        <Section title={t.links}>
          <ul className="flex flex-wrap gap-x-lg gap-y-2">
            {profile.socialLinks.map((l) => (
              <li key={l.url + l.platform}>
                <a href={l.url} target="_blank" rel="noreferrer" className="text-body underline underline-offset-4 hover:text-primary">
                  {l.platform}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}

// YouTube serves a still for any video id; Vimeo needs an API call, so it gets the plain tile until
// the server stores a thumbnail with the link.
function videoThumbnail(video: ArtistProfileView["videos"][number]) {
  if (video.provider !== "youtube") return undefined;
  const id = video.url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}

function Section({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-sm">
      <h2 className="text-title-sm font-title text-muted-foreground">
        {aside ? `${title} · ` : title}
        {aside ? <span className="font-normal">{aside}</span> : null}
      </h2>
      {children}
    </section>
  );
}
