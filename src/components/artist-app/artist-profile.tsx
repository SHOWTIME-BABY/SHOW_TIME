"use client";

import { useState } from "react";
import { videoThumbnail } from "@/lib/video";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { ChevronRightIcon, FileTextIcon, PaperclipIcon, PlayIcon, SettingsIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { plural } from "@/i18n/app/venue-app";
import { applicantsCopy } from "@/i18n/app/applicants";
import { audienceCopy } from "@/i18n/app/audience";
import { ApplicantDetail } from "@/components/applicants/applicant-detail";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { SectionHeading } from "@/components/showtime/section-heading";
import { StatusBadge } from "@/components/showtime/status-badge";
import { needsProof, pastGigLine } from "@/components/artist-profile/past-gigs-editor";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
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
  /** edit: the profile editor; `?gig=<id>` is added to open a gig's sheet (Add proof). */
  hrefs: { edit: string; settings: string };
  /** Someone else looking (a venue): only the venue's view of the act, without the act's own controls. */
  asVisitor?: boolean;
};

const providers = { spotify: "Spotify", soundcloud: "SoundCloud", bandcamp: "Bandcamp", youtube: "YouTube", vimeo: "Vimeo" };

// The act's own profile (Wonder: Artist Profile; benchmark artists.md §1: Shazam's song rows with
// a source, DICE's dates on the profile). Photo, name, size and city, genres, bio; then Music,
// Videos, Lineup, what they need on site with the technical rider, Gigs and Links. "See as a venue"
// shows the venue's own applicant view of the act (ApplicantDetail), as when the act applies
// (decision 25 Nov 2026).
export function ArtistProfile({ copy, lang, profile, gigs, today, hrefs, asVisitor }: ArtistProfileProps) {
  const t = copy.profile;
  const [asVenue, setAsVenue] = useState(false);
  const people = profile.lineup.reduce((n, row) => n + row.count, 0);
  const size = fill(t.size[String(people) as keyof typeof t.size] ?? t.size.other, { n: people });
  const upcoming = gigs.filter((g) => g.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const played = gigs.filter((g) => g.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const longDay = (iso: string) => format(parseISO(iso), "EEE d MMM yyyy", { locale: lang === "fr" ? fr : enGB });
  // Past gigs (6 Dec 2026): others only ever get checked ones; the act also sees the rest, each with
  // where its proof stands and Add proof while it needs one.
  const pg = pastGigsCopy(lang);
  const checked = profile.pastGigs.filter((g) => g.status === "valid");
  const unchecked = asVisitor ? [] : profile.pastGigs.filter((g) => g.status !== "valid");

  if (asVenue || asVisitor) {
    const venueCopy = applicantsCopy(lang).detail;
    const meta = [profile.genres.slice(0, 2).map((g) => g.label).join(", "), size].filter(Boolean).join(" · ");
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-lg px-inset-md py-inset-md md:px-inset-lg md:py-xl">
        {asVisitor ? null : (
          <Notice
            tone="info"
            role="status"
            action={
              <Button size="sm" variant="outline" onClick={() => setAsVenue(false)}>
                {t.backToMine}
              </Button>
            }
          >
            {t.venueView}
          </Notice>
        )}
        <h1 className="sr-only">{profile.actName}</h1>
        <ApplicantDetail
          copy={venueCopy}
          meta={meta}
          fit={[]}
          audience={profile.usualAudience ? { value: audienceCopy(lang).range[profile.usualAudience], label: audienceCopy(lang).usualAudience } : undefined}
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
              videos: profile.videos,
              genres: profile.genres,
              homeCity: profile.homeBase,
              previousGigs: [...gigs.filter((g) => g.date < today).map((g) => g.venueName), ...checked.map((g) => g.venueName)],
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
          <ListCard>
            {profile.music.map((m) => (
              <ListCardItem key={m.url + m.title} href={m.url}>
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <PlayIcon className="size-4 fill-current" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-body">{m.title ?? fill(t.listen, { provider: providers[m.provider] })}</span>
                    <span className="text-caption text-muted-foreground">
                      {providers[m.provider]} <span className="sr-only">{t.newTab}</span>
                    </span>
                  </span>
              </ListCardItem>
            ))}
          </ListCard>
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
        <ListCard>
          {profile.lineup.map((row) => (
            <ListCardItem key={row.instrument} className="justify-between">
              {row.instrument}
              <span className="text-muted-foreground tabular-nums">{row.count}</span>
            </ListCardItem>
          ))}
        </ListCard>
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

      {gigs.length || checked.length || unchecked.length ? (
        <Section title={t.gigs}>
          {gigs.length ? (
            <ListCard>
              {[...upcoming, ...played].map((g) => {
                const soon = g.date >= today;
                return (
                  <ListCardItem key={g.id} href={g.href} className="justify-between">
                      <span className="flex flex-col">
                        <span className="text-body">{g.venueName}</span>
                        <span className={soon ? "text-caption text-primary" : "text-caption text-muted-foreground"}>{longDay(g.date)}</span>
                      </span>
                      <span className="text-caption text-muted-foreground">{soon ? t.upcoming : t.played}</span>
                  </ListCardItem>
                );
              })}
            </ListCard>
          ) : null}
          {checked.length ? (
            <ListCard aria-label={t.before}>
              {checked.map((g) => (
                <ListCardItem key={g.id} className="justify-between">
                  <span className="flex flex-col">
                    <span className="text-body">{g.venueName}</span>
                    <span className="text-caption text-muted-foreground">{pastGigLine(g, lang, "")}</span>
                  </span>
                  <span className="text-caption text-muted-foreground">{t.before}</span>
                </ListCardItem>
              ))}
            </ListCard>
          ) : null}
          {unchecked.length ? (
            <div className="flex flex-col gap-sm">
              <p className="text-label text-muted-foreground">{pg.profile.toProve}</p>
              <ListCard aria-label={pg.label}>
                {unchecked.map((g) => (
                  <ListCardItem key={g.id} className="flex-wrap justify-between">
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-body">{g.venueName}</span>
                      <span className="text-caption text-muted-foreground">{pastGigLine(g, lang, pg.noDate)}</span>
                      {g.status === "rejected" && g.reason ? <span className="text-caption text-muted-foreground">{g.reason}</span> : null}
                    </span>
                    <StatusBadge group="pastGig" status={g.status} lang={lang} />
                    {needsProof(g) ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`${hrefs.edit}?gig=${encodeURIComponent(g.id)}`}>
                          <PaperclipIcon aria-hidden />
                          <span className="sr-only">{g.venueName}: </span>
                          {pg.addProof}
                        </Link>
                      </Button>
                    ) : null}
                  </ListCardItem>
                ))}
              </ListCard>
            </div>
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

function Section({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-sm">
      <SectionHeading aside={aside}>{title}</SectionHeading>
      {children}
    </section>
  );
}
