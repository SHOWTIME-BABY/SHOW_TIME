"use client";

import { useState } from "react";
import { AlertTriangleIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon, MusicIcon, UsersIcon } from "lucide-react";
import type { ApplicantsCopy } from "@/i18n/app/applicants";
import { plural } from "@/i18n/app/venue-app";
import type { FitRow } from "./fit";
import type { ReviewApplication } from "./types";

const providers = { spotify: "Spotify", soundcloud: "SoundCloud", bandcamp: "Bandcamp" } as const;

type ApplicantDetailProps = {
  application: ReviewApplication;
  copy: ApplicantsCopy["detail"];
  /** "Indie rock · 4 members · applied 2 days ago", already formatted. */
  meta: string;
  fit: FitRow[];
};

// One application, media first (benchmark: Deputy): the act's photos, who they are and where
// from, who is coming to play, where to listen, then their message and how they fit the Call.
// Two columns when the panel is wide enough, one otherwise (container query, not the window).
export function ApplicantDetail({ application, copy: t, meta, fit }: ApplicantDetailProps) {
  const { artist } = application;
  const people = application.lineup.reduce((sum, row) => sum + row.count, 0);

  return (
    <div className="@container flex flex-col gap-lg">
      <div className="flex flex-col gap-lg @2xl:flex-row">
        <Photos key={application.id} photos={artist.photos} name={artist.name} copy={t} />

        <div className="flex w-full flex-col gap-md @2xl:w-80 @2xl:shrink-0">
          <div className="flex flex-col gap-1">
            <h2 className="text-title-lg font-title">{artist.name}</h2>
            <p className="text-label text-muted-foreground">{meta}</p>
          </div>

          {artist.homeCity || artist.previousGigs.length ? (
            <dl className="grid grid-cols-2 gap-2">
              {artist.previousGigs.length ? (
                <Stat value={String(artist.previousGigs.length)} label={plural(t.previousGigs, artist.previousGigs.length)} title={artist.previousGigs.join(", ")} />
              ) : null}
              {artist.homeCity ? <Stat value={artist.homeCity} label={t.basedIn} /> : null}
            </dl>
          ) : null}

          <section aria-labelledby={`${application.id}-performing`} className="flex flex-col gap-2 rounded-card bg-card p-3">
            <div className="flex items-center justify-between gap-sm">
              <h3 id={`${application.id}-performing`} className="flex items-center gap-2 text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">
                <UsersIcon aria-hidden className="size-3.5" />
                {t.performingAs}
              </h3>
              <span className="text-label font-title">
                {t.performing[application.performingAs]}
                {people ? ` · ${plural(t.people, people)}` : ""}
              </span>
            </div>
            {application.lineup.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {application.lineup.map((row) => (
                  <li key={row.instrument} className="rounded-sm bg-secondary px-2 py-0.5 text-caption">
                    {row.count > 1 ? `${row.count} × ${row.instrument}` : row.instrument}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {artist.musicEmbeds.length ? (
            <ul aria-label={t.listen} className="flex flex-col gap-2">
              {artist.musicEmbeds.map((embed) => (
                <li key={embed.url}>
                  <a
                    href={embed.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-sm rounded-card bg-card p-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <MusicIcon className="size-4" />
                    </span>
                    <span className="flex-1 text-label font-title">{t.listenOn.replace("{provider}", providers[embed.provider])}</span>
                    <ExternalLinkIcon aria-hidden className="size-4 text-muted-foreground" />
                    <span className="sr-only">{t.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          {artist.socialLinks.length ? (
            <ul aria-label={t.links} className="flex flex-wrap gap-2">
              {artist.socialLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-8 items-center gap-1.5 rounded-full border px-3 text-label outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.platform}
                    <ExternalLinkIcon aria-hidden className="size-3" />
                    <span className="sr-only">{t.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-lg @2xl:flex-row">
        <section aria-labelledby={`${application.id}-message`} className="flex flex-1 flex-col gap-2">
          <h3 id={`${application.id}-message`} className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">
            {t.message}
          </h3>
          {application.note ? (
            <blockquote className="border-l-2 pl-4 text-body leading-relaxed">“{application.note}”</blockquote>
          ) : (
            <p className="text-label text-muted-foreground">{t.noMessage}</p>
          )}
        </section>

        {fit.length ? (
        <section aria-labelledby={`${application.id}-fit`} className="flex w-full flex-col gap-2 @2xl:w-80 @2xl:shrink-0">
          <h3 id={`${application.id}-fit`} className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">
            {t.fit}
          </h3>
          <ul className="flex flex-col gap-2">
            {fit.map((row) => (
              <li key={row.text} className="flex items-start gap-2.5 text-label">
                {row.ok ? (
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" aria-label={t.fitOk} />
                ) : (
                  <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-label={t.fitWarn} />
                )}
                {row.text}
              </li>
            ))}
          </ul>
        </section>
        ) : null}
      </div>
    </div>
  );
}

function Stat({ value, label, title }: { value: string; label: string; title?: string }) {
  return (
    <div title={title} className="flex flex-col-reverse gap-0.5 rounded-card bg-card p-3">
      <dt className="text-caption text-muted-foreground">{label}</dt>
      <dd className="truncate text-title-sm font-strong">{value}</dd>
    </div>
  );
}

function Photos({ photos, name, copy: t }: { photos: string[]; name: string; copy: ApplicantsCopy["detail"] }) {
  const [index, setIndex] = useState(0);
  if (!photos.length)
    return (
      <div aria-hidden className="flex aspect-video min-w-0 flex-1 items-center justify-center rounded-card bg-card text-display-sm font-title text-muted-foreground @2xl:aspect-auto @2xl:h-75">
        {name.split(/\s+/).filter((w) => /\p{L}/u.test(w[0] ?? "")).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("")}
      </div>
    );
  const go = (step: number) => setIndex((i) => (i + step + photos.length) % photos.length);

  return (
    <div className="relative aspect-video min-w-0 flex-1 overflow-hidden rounded-card bg-secondary @2xl:aspect-auto @2xl:h-75">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[index]} alt="" className="size-full object-cover" />
      {photos.length > 1 ? (
        <>
          <span className="absolute bottom-3 left-3 rounded-sm bg-background/70 px-2.5 py-1 text-caption text-foreground" aria-live="polite">
            {t.photos.replace("{i}", String(index + 1)).replace("{n}", String(photos.length))}
          </span>
          <span className="absolute right-3 bottom-3 flex gap-1">
            <button type="button" onClick={() => go(-1)} aria-label={t.prevPhoto} className="flex size-8 items-center justify-center rounded-full bg-background/70 text-foreground outline-none hover:bg-background/90 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <ChevronLeftIcon aria-hidden className="size-4" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t.nextPhoto} className="flex size-8 items-center justify-center rounded-full bg-background/70 text-foreground outline-none hover:bg-background/90 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <ChevronRightIcon aria-hidden className="size-4" />
            </button>
          </span>
        </>
      ) : null}
    </div>
  );
}
