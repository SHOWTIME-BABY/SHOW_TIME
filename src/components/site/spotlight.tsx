"use client";

import { useState } from "react";
import { BellIcon, PhoneIcon } from "lucide-react";
import { ApplicantRow } from "@/components/showtime/applicant-row";
import { AvailabilityCard } from "@/components/showtime/availability-card";
import { Avatar } from "@/components/showtime/avatar";
import { LineupSlots } from "@/components/showtime/lineup-slots";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { NumberStepper } from "@/components/showtime/number-stepper";
import { StatusBadge } from "@/components/showtime/status-badge";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { StepScene, type SceneStep } from "./cutout/step-scenes";
import { FilmExtract } from "./proof-film";
import { spotlightWords } from "./spotlight-words";

// The proof figures on the landing pages (review 2026-11-26 round 4, accepted): instead of a
// whole app screen shrunk into a frame, each step lifts out the one or two pieces of interface
// that prove it, at the size they have in the app, under a cut-paper scene of that step
// (round 2026-12-15-9; before that, over a grey concert photo). They are the
// app's own components rendered live, so they stay sharp and readable on a phone. The tile is
// inert: a picture of the app, not a working copy, so nothing in it takes focus or clicks; the
// figure's caption says what it shows.

export type SpotlightKind = "post" | "stage" | "applicants" | "gig" | "feed" | "call" | "set";

const lift = "shadow-[0_24px_64px_-12px_rgba(0,0,0,0.7)]";
const overline = "text-caption tracking-wide text-muted-foreground uppercase";

// The second piece overlaps the first, offset to one side. It sits on an opaque card so a
// tinted, see-through piece (a warning) never shows the one underneath through it.
function Second({ side = "right", children }: { side?: "left" | "right"; children: React.ReactNode }) {
  return (
    <div className={cn("relative z-10 -mt-2 w-[84%] rounded-card bg-background", side === "right" ? "self-end @lg:translate-x-8" : "self-start @lg:-translate-x-8", lift)}>
      {children}
    </div>
  );
}

function Post({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].post;
  const [n, setN] = useState(2);
  return (
    <>
      <div className={lift}>
        <AvailabilityCard call={{ venueName: w.venue, coverSrc: "/photos/stage-mic.jpg", payType: w.payType, payAmount: w.pay, dateLine: w.date, genres: w.genres, countLine: w.count }} />
      </div>
      <Second side="left">
        <div className="flex items-center justify-between gap-md rounded-card border bg-card px-4 py-3">
          <span className="text-label font-title">{w.stepper}</span>
          <NumberStepper value={n} onChange={setN} min={1} max={6} label={w.stepper} fewerLabel={w.fewer} moreLabel={w.more} />
        </div>
      </Second>
    </>
  );
}

function Stage({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].stage;
  return (
    <>
      <div className={cn("flex flex-col gap-3 rounded-card border bg-card p-4", lift)}>
        <span className={overline}>{w.heading}</span>
        <div className="flex items-start justify-between gap-sm">
          <span className="flex flex-col">
            <span className="text-caption text-muted-foreground">{w.brand}</span>
            <span className="text-title-sm font-title">{w.model}</span>
          </span>
          <span className="rounded-full border px-3 py-1 text-label font-title">×2</span>
        </div>
        <p className="rounded-md border border-primary bg-background px-3 py-2 text-label">{w.note}</p>
        <ListCard className="mt-1 border bg-background">
          {w.rows.map(([k, v]) => (
            <ListCardItem key={k} className="justify-between py-2 text-label">
              <span className="text-muted-foreground">{k}</span>
              <span className="font-title">{v}</span>
            </ListCardItem>
          ))}
        </ListCard>
      </div>
      <Second>
        <Notice tone="warning">{w.match}</Notice>
      </Second>
    </>
  );
}

function Applicants({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].applicants;
  return (
    <>
      <div className={cn("flex flex-col gap-1 rounded-card border bg-background p-2", lift)}>
        <span className={cn(overline, "px-3 pt-2 pb-1")}>{w.heading}</span>
        {w.rows.map((a, i) => (
          <ApplicantRow key={a.name} applicant={a} selected={i === 0} unseenLabel={w.unseen} onSelect={() => {}} />
        ))}
      </div>
      <Second>
        <div className="flex flex-col gap-3 rounded-card border bg-card p-4">
          <StatusBadge group="application" status="retained" lang={lang} />
          <LineupSlots total={3} confirmed={1} shortlisted={1} label={w.slots} />
        </div>
      </Second>
    </>
  );
}

function Gig({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].gig;
  return (
    <>
      <div className={cn("flex flex-col gap-2", lift)}>
        {/* no visible "Running order" label (Mía: hard to read, not needed); kept for screen readers */}
        <ListCard as="ol" className="border" aria-label={w.heading}>
          {w.rows.map(([name, meta, time], i) => (
            <ListCardItem key={name} current={i === 1}>
              <span className="w-4 text-caption text-muted-foreground">{i + 1}</span>
              <Avatar kind="act" size="xs" name={name} src={i === 1 ? "/photos/red-guitar-purple.jpg" : undefined} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label font-title">{name}</span>
                <span className="truncate text-caption text-muted-foreground">{meta}</span>
              </span>
              <span className={cn("text-label", i === 1 && "font-title")}>{time}</span>
            </ListCardItem>
          ))}
        </ListCard>
      </div>
      <Second side="left">
        <Notice tone="warning">{w.warn}</Notice>
      </Second>
    </>
  );
}

function Feed({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].feed;
  // La Dame de Canton (row 2) is a venue, so its photo is the stage, not a band.
  const covers = ["/photos/drums-backlit.jpg", "/photos/stage-mic.jpg", "/photos/keys-in-red.jpg"];
  return (
    <>
      <div className={cn("flex flex-col gap-2", lift)}>
        <span className={overline}>{w.heading}</span>
        {w.rows.map((call, i) => (
          <AvailabilityCard key={call.venueName} layout="row" lang={lang} call={{ ...call, coverSrc: covers[i], dateLine: call.when, status: i === 1 ? "partially_filled" : "open" }} />
        ))}
      </div>
      <Second side="left">
        <div className="flex items-start gap-3 rounded-card border bg-card px-4 py-3">
          <BellIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="flex flex-col">
            <span className="text-label font-title">{w.ping}</span>
            <span className="text-caption text-muted-foreground">{w.pingWhen}</span>
          </span>
        </div>
      </Second>
    </>
  );
}

function Call({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].call;
  return (
    <>
      <div className={cn("overflow-hidden rounded-card border bg-background", lift)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/stage-mic.jpg" alt="" className="aspect-[16/7] w-full object-cover" />
        <div className="flex flex-col gap-3 p-4">
          <span className="flex flex-col gap-0.5">
            <span className="text-title-sm font-title">{w.venue}</span>
            <span className="text-label text-muted-foreground">{w.title}</span>
            <span className="text-label">{w.date}</span>
          </span>
          <StatusBadge group="availability" status="open" lang={lang} />
          <dl className="grid grid-cols-3 gap-2 rounded-card bg-card p-3">
            {w.facts.map(([k, v]) => (
              <div key={k} className="flex flex-col">
                <dt className="text-caption text-muted-foreground">{k}</dt>
                <dd className="text-label font-title">{v}</dd>
              </div>
            ))}
          </dl>
          <Notice tone="warning">{w.match}</Notice>
        </div>
      </div>
      <Second>
        <div className="flex items-center justify-between gap-md rounded-card border bg-card px-4 py-3">
          <span className="flex flex-col">
            <span className="text-label font-title">{w.left}</span>
            <span className="text-caption text-muted-foreground">{w.leftNote}</span>
          </span>
          <Button size="sm">{w.apply}</Button>
        </div>
      </Second>
    </>
  );
}

function Set({ lang }: { lang: Locale }) {
  const w = spotlightWords[lang].set;
  return (
    <>
      <div className={cn("flex flex-col gap-3 rounded-card border bg-card p-4", lift)}>
        <span className={overline}>{w.label}</span>
        <span className="flex items-baseline justify-between gap-sm">
          <span className="text-title font-title">{w.time}</span>
          <span className="text-caption text-muted-foreground">{w.rank}</span>
        </span>
        <dl className="grid grid-cols-3 gap-2 border-y py-3">
          {w.facts.map(([k, v]) => (
            <div key={k} className="flex flex-col">
              <dt className="text-caption text-muted-foreground">{k}</dt>
              <dd className="text-label font-title">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between gap-sm">
          <span className="flex flex-col">
            <span className="text-caption text-muted-foreground">{w.contactLabel}</span>
            <span className="text-label font-title">{w.contact}</span>
          </span>
          <Button variant="outline" size="sm">
            <PhoneIcon aria-hidden />
            {w.call}
          </Button>
        </div>
      </div>
      <Second>
        <Notice tone="warning">{w.warn}</Notice>
      </Second>
    </>
  );
}

const bodies: Record<SpotlightKind, (props: { lang: Locale }) => React.ReactNode> = { post: Post, stage: Stage, applicants: Applicants, gig: Gig, feed: Feed, call: Call, set: Set };

// Above the pieces: the cut-paper scene of that step of the night (review 2026-12-15 round 9),
// in place of the grey concert photo. Artist-side pieces reuse the same scenes: finding a
// night is the posted night, the call is the stage, the set is showtime.
const sceneFor: Record<SpotlightKind, SceneStep> = { post: 1, feed: 1, stage: 2, call: 2, applicants: 3, gig: 4, set: 4 };

// The pieces alone, without their tile (for the pinned version in review round 2026-12-15-10).
export function SpotlightPieces({ kind, lang }: { kind: SpotlightKind; lang: Locale }) {
  const Body = bodies[kind];
  return (
    <div inert className="dark flex flex-col text-foreground select-none">
      <Body lang={lang} />
    </div>
  );
}

export function Spotlight({ kind, lang }: { kind: SpotlightKind; lang: Locale }) {
  const Body = bodies[kind];
  return (
    <div inert className="dark @container relative overflow-hidden rounded-[16px] bg-brand-ink text-foreground select-none @lg:rounded-[20px]">
      {sceneFor[kind] === 3 ? <FilmExtract lang={lang} part="booker" /> : sceneFor[kind] === 4 ? <FilmExtract lang={lang} part="showtime" /> : <StepScene step={sceneFor[kind]} lang={lang} />}
      <div className="relative mx-auto -mt-6 flex max-w-[420px] flex-col px-3 pb-8 @lg:-mt-10 @lg:px-10 @lg:pb-12">
        <Body lang={lang} />
      </div>
    </div>
  );
}
