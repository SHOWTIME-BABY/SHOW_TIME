"use client";

import { audienceCopy, audienceFit } from "@/i18n/app/audience";
import { useState } from "react";
import Link from "next/link";
import {
  Building2Icon,
  CheckIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  LockIcon,
  MapPinIcon,
  MegaphoneIcon,
  PiggyBankIcon,
  ShareIcon,
  SpeakerIcon,
  TriangleAlertIcon,
  UsersIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { plural } from "@/i18n/app/venue-app";
import { Avatar } from "@/components/showtime/avatar";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { SectionHeading } from "@/components/showtime/section-heading";
import { cn } from "@/lib/utils";
import type { ChipOption } from "@/components/showtime/choice-chips";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge, type ApplicationStatus } from "@/components/showtime/status-badge";
import { ApplySheet } from "./apply-sheet";
import { closeDay, countLine, daysLeft, fill, longDate, payAmount, shortDate } from "./format";
import type { ArtistCall, ArtistSummary, NewApplication } from "./types";

type CallPageProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  call: ArtistCall;
  artist: ArtistSummary;
  /** "YYYY-MM-DD" from the server. */
  today: string;
  /** The act's application to this Call, if any. */
  application?: { status: ApplicationStatus; appliedOn: string; venueConfirmed?: boolean; artistConfirmed?: boolean };
  /** Where the act confirms its side (Applications, with the confirm dialog open). Shown once the venue offered the slot. */
  confirmHref?: string;
  /** Review round 2026-12-15-2, proposal 8: how the acts share the evening, when the venue said. */
  sets?: { format: "roles"; opener: number; headliner: number } | { format: "coplateau" };
  backHref: string;
  onApply?: (application: NewApplication) => void;
  onWithdraw?: () => void;
  onFollow?: (following: boolean) => void;
  /** The venue's page (Wonder: Artist Venue Profile), opened from its name. */
  venueHref?: string;
  /** All equipment tags, for who's playing in the Apply sheet (needs per night). */
  equipment?: ChipOption[];
  /** A logged-out visitor (decisions 21 Nov and 2 Dec 2026): no pay, no backline match, and Apply / Follow lead here. */
  signUpHref?: string;
  /** Applying isn't open yet (the Call is on real data before applications are): Apply is disabled and this says why. */
  applyNote?: string;
  /** Applying or withdrawing didn't go through (the night closed, a lost connection): said above the bar. */
  error?: string;
};

// A Call as the artist sees it (Wonder: Artist Call Page; benchmark: Handshake's "at a glance").
// Facts first (set, load-in, capacity, and how many of the act's backline needs the venue has),
// then who's already on the bill, what the venue is looking for, pay, the venue and its gear.
// The apply bar stays at the bottom; once applied, it shows the application's status instead.
export function CallPage({ copy, lang, call, artist, today, backHref, onApply, onWithdraw, onFollow, venueHref, equipment, signUpHref, applyNote, error, confirmHref, sets: setsProp, ...props }: CallPageProps) {
  const sets = setsProp ?? call.sets;
  const t = copy.call;
  const [application, setApplication] = useState(props.application);
  // Shortlisted and the venue offered the slot: the act's move, said on the bar with Confirm (Mía,
  // 15 Dec 2026: "Shortlisted" alone hid that the venue was waiting on the act).
  const offered = application?.status === "retained" && !!application.venueConfirmed && !application.artistConfirmed;
  const youConfirmed = application?.status === "retained" && !!application.artistConfirmed && !application.venueConfirmed;
  const [following, setFollowing] = useState(call.venue.followed);
  const [applying, setApplying] = useState(false);

  const venueTags = new Set(call.venue.equipment.flatMap((g) => g.items.map((i) => i.slug)));
  const needs = artist.backline;
  const has = needs.filter((n) => venueTags.has(n.slug));
  const missing = needs.filter((n) => !venueTags.has(n.slug));
  const left = daysLeft(call, today);
  const last = closeDay(call);
  const closed = left !== null && left < 0;
  const amount = payAmount(call, lang);
  // The audience the venue asks for, against the act's own (decided 2 Dec 2026): a warning, never a block.
  const crowd = audienceFit("artist", artist.usualAudience, call.minAudience, audienceCopy(lang));
  const openSlots = Math.max(0, call.desiredArtistCount - call.lineup.length);
  const when = fill(t.at, { date: longDate(call.date, lang), time: call.doors });
  const payLine =
    call.payType === "fixed_rate" && amount ? fill(t.perAct, { amount }) : call.payType === "door_split" && call.doorSplit != null ? fill(t.split, { split: call.doorSplit }) : t.unpaid;

  async function share() {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: call.venue.name, text: when, url }).catch(() => {});
    else await navigator.clipboard?.writeText(url);
  }

  return (
    <div className="flex flex-col">
      <div className="relative md:mx-auto md:mt-lg md:w-full md:max-w-3xl md:px-inset-lg">
        {call.venue.coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={call.venue.coverSrc} alt="" className="h-60 w-full object-cover md:h-80 md:rounded-card" />
        ) : (
          <div aria-hidden className="h-60 w-full bg-secondary md:rounded-card" />
        )}
        <div className="absolute inset-x-inset-md top-inset-md flex justify-between md:inset-x-[calc(var(--spacing-inset-lg)+var(--spacing-inset-md))]">
          <Link href={backHref} aria-label={t.close} className="flex size-10 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur hover:bg-background/90">
            <XIcon aria-hidden className="size-5" />
          </Link>
          <button type="button" onClick={share} aria-label={t.share} className="flex size-10 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur hover:bg-background/90">
            <ShareIcon aria-hidden className="size-4.5" />
          </button>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-xl px-inset-md pt-lg pb-32 md:px-inset-lg">
        <header className="flex flex-col gap-sm">
          <h1 className="text-display-sm font-title">{call.venue.name}</h1>
          {call.title ? <p className="text-title-sm text-muted-foreground">{call.title}</p> : null}
          <p className="text-title-sm">{when}</p>
          <p className="flex flex-wrap items-center gap-sm">
            <StatusBadge group="availability" status={call.status} lang={lang} />
            <span className="text-label text-muted-foreground">{countLine(call, copy.feed)}</span>
          </p>
        </header>

        <section className="flex flex-col gap-md rounded-card bg-card p-inset-md">
          <dl className="grid grid-cols-3 gap-sm">
            <Fact label={t.set} value={sets?.format === "roles" ? fill(t.setRange, { opener: sets.opener, headliner: sets.headliner }) : call.setLengthMinutes ? fill(t.minutes, { n: call.setLengthMinutes }) : "–"} />
            <Fact label={t.loadIn} value={call.loadIn ?? "–"} />
            <Fact label={t.capacity} value={call.venue.capacity ? String(call.venue.capacity) : "–"} />
          </dl>
          {sets ? (
            <p className="text-label text-muted-foreground">
              {sets.format === "roles" ? fill(t.setsRoles, { opener: sets.opener, headliner: sets.headliner }) : fill(t.setsCoplateau, { n: call.setLengthMinutes ?? 45 })}
            </p>
          ) : null}
          {signUpHref ? null : <p className="flex items-center gap-sm border-t pt-md text-body">
            {needs.length === 0 ? (
              <span className="text-muted-foreground">{t.backlineNone}</span>
            ) : (
              <>
                <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", missing.length ? "bg-warning/16 text-warning" : "bg-success/16 text-success")}>
                  {missing.length ? <TriangleAlertIcon className="size-3.5" /> : <CheckIcon className="size-3.5" />}
                </span>
                {missing.length ? fill(t.backlineSome, { n: has.length, total: needs.length }) : fill(t.backlineAll, { total: needs.length })}
              </>
            )}
          </p>}
          {crowd ? (
            <p className="flex items-center gap-sm text-body">
              <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", crowd.ok ? "bg-success/16 text-success" : "bg-warning/16 text-warning")}>
                {crowd.ok ? <CheckIcon className="size-3.5" /> : <TriangleAlertIcon className="size-3.5" />}
              </span>
              {crowd.text}
            </p>
          ) : null}
        </section>

        <Section icon={UsersIcon} title={t.whosPlaying} aside={fill(t.ofTotal, { n: call.lineup.length, total: call.desiredArtistCount })}>
          <ListCard>
            {call.lineup.map((act) => (
              <ListCardItem key={act.name}>
                <Avatar kind="act" name={act.name} src={act.photoSrc} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body font-title">{act.name}</span>
                  <span className="truncate text-caption text-muted-foreground">{act.meta}</span>
                </span>
                <span className="text-caption">{t.confirmedAct}</span>
              </ListCardItem>
            ))}
            {Array.from({ length: openSlots }, (_, i) => (
              <ListCardItem key={i} className="text-muted-foreground">
                <span aria-hidden className="size-10 shrink-0 rounded-full border border-dashed" />
                {t.openSlot}
              </ListCardItem>
            ))}
          </ListCard>
        </Section>

        <Section icon={MegaphoneIcon} title={t.lookingFor}>
          <div className="flex flex-wrap gap-2 rounded-card bg-card p-inset-md">
            {call.genres.length ? call.genres.map((g) => <Badge key={g.slug} variant="secondary">{g.label}</Badge>) : <span className="text-body text-muted-foreground">{t.anyGenre}</span>}
          </div>
          {call.description ? (
            <div className="flex flex-col gap-1">
              <h3 className="text-label font-title text-muted-foreground">{t.about}</h3>
              <p className="text-body leading-relaxed">{call.description}</p>
            </div>
          ) : null}
        </Section>

        <Section icon={PiggyBankIcon} title={t.compensation}>
          {signUpHref ? (
            // Visitors don't get the pay columns at all (migration …_audience_and_visitor_pay.sql).
            <Link href={signUpHref} className="flex items-center gap-sm rounded-card bg-card p-inset-md text-body font-title text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <LockIcon aria-hidden className="size-4" />
              {t.payHidden}
            </Link>
          ) : (
            <div className="flex flex-col gap-sm rounded-card bg-card p-inset-md">
              <p className="flex flex-wrap items-center gap-sm">
                <Badge variant="outline" className="font-mono">
                  {copy.feed.payTypes[call.payType]}
                </Badge>
                <span className="text-title-sm font-title">{payLine}</span>
              </p>
              {call.perks.length ? <p className="text-body text-muted-foreground">{call.perks.join(" · ")}</p> : null}
            </div>
          )}
        </Section>

        <Section icon={Building2Icon} title={t.venue}>
          <div className="flex flex-col gap-md rounded-card bg-card p-inset-md">
            <div className="flex items-center gap-sm">
              <Avatar kind="venue" name={call.venue.name} />
              {venueHref ? (
                <Link href={venueHref} className="flex-1 text-body font-title underline-offset-4 hover:underline">
                  {call.venue.name}
                </Link>
              ) : (
                <span className="flex-1 text-body font-title">{call.venue.name}</span>
              )}
              {signUpHref ? (
                <Button asChild variant="secondary">
                  <Link href={signUpHref}>{t.follow}</Link>
                </Button>
              ) : (
                <Button
                  variant={following ? "outline" : "secondary"}
                  aria-pressed={following}
                  onClick={() => {
                    setFollowing(!following);
                    onFollow?.(!following);
                  }}
                >
                  {following ? t.following : t.follow}
                </Button>
              )}
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${call.venue.address}`)}`}
              target="_blank"
              rel="noreferrer"
              className="relative flex h-36 items-end justify-end overflow-hidden rounded-md bg-secondary p-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span aria-hidden className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <MapPinIcon className="size-4.5" />
              </span>
              <span className="relative flex items-center gap-1.5 rounded-sm bg-background px-2.5 py-1 text-caption">
                {t.openInMaps}
                <ExternalLinkIcon aria-hidden className="size-3" />
                <span className="sr-only">{t.newTab}</span>
              </span>
            </a>
            <p className="flex items-center gap-2 text-label text-muted-foreground">
              <MapPinIcon aria-hidden className="size-4 shrink-0" />
              {call.venue.address}
            </p>
          </div>
        </Section>

        {call.venue.equipment.length ? (
          <Section icon={SpeakerIcon} title={t.backline}>
            <ListCard>
              {call.venue.equipment.map((group) => {
                const mine = group.items.filter((i) => needs.some((n) => n.slug === i.slug)).length;
                return (
                  <li key={group.category}>
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-sm px-inset-md py-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                        <span className="flex-1 text-body font-title">{group.category}</span>
                        {mine ? <CheckIcon aria-hidden className="size-4 text-success" /> : null}
                        <span className="text-caption text-muted-foreground">{plural(t.items, group.items.length)}</span>
                        <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
                      </summary>
                      <ul className="flex flex-col gap-1.5 px-inset-md pb-md">
                        {group.items.map((item) => {
                          const needed = needs.some((n) => n.slug === item.slug);
                          return (
                            <li key={item.slug} className="flex items-center gap-2 text-label">
                              <CheckIcon aria-hidden className={cn("size-3.5", needed ? "text-success" : "text-muted-foreground")} />
                              {item.label}
                              {needed ? <span className="text-caption text-success">· {t.yourNeed}</span> : null}
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  </li>
                );
              })}
            </ListCard>
          </Section>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background">
        {error ? (
          <p role="alert" className="mx-auto max-w-3xl px-inset-md pt-sm text-caption text-error md:px-inset-lg">
            {error}
          </p>
        ) : null}
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-md px-inset-md pt-md pb-[max(var(--spacing-md),env(safe-area-inset-bottom))] md:px-inset-lg">
          {application && application.status !== "withdrawn" ? (
            <>
              <div className="flex flex-col gap-1">
                <StatusBadge group="application" status={application.status} lang={lang} />
                <span className="text-caption text-muted-foreground">
                  {offered ? fill(t.offered, { venue: call.venue.name }) : youConfirmed ? fill(t.youConfirmed, { venue: call.venue.name }) : fill(t.applied, { date: shortDate(application.appliedOn, lang) })}
                </span>
              </div>
              {offered && confirmHref ? (
                <Button asChild size="lg">
                  <Link href={confirmHref}>{t.confirmSide}</Link>
                </Button>
              ) : application.status === "pending" || application.status === "retained" ? (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setApplication({ ...application, status: "withdrawn" });
                    onWithdraw?.();
                  }}
                >
                  {t.withdraw}
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <div className="flex flex-col">
                <span className="text-title-sm font-title">
                  {closed ? t.closed : left === null ? t.noDeadline : left === 0 ? t.lastDay : plural(t.daysLeft, left)}
                </span>
                {last && !closed ? <span className="text-caption text-muted-foreground">{fill(t.closesOn, { date: shortDate(last, lang) })}</span> : null}
                {application?.status === "withdrawn" ? <span className="text-caption text-muted-foreground">{t.withdrawn}</span> : null}
                {applyNote && !signUpHref ? <span className="text-caption text-muted-foreground">{applyNote}</span> : null}
              </div>
              {signUpHref ? (
                <Button asChild size="lg">
                  <Link href={signUpHref}>{t.signUpToApply}</Link>
                </Button>
              ) : (
                <Button size="lg" disabled={!!applyNote || closed || call.status === "filled" || call.status === "cancelled"} onClick={() => setApplying(true)}>
                  {application?.status === "withdrawn" ? t.applyAgain : t.apply}
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      <ApplySheet
        open={applying}
        onOpenChange={setApplying}
        copy={copy.apply}
        lang={lang}
        availabilityId={call.id}
        venueName={call.venue.name}
        line={fill(copy.apply.line, { date: longDate(call.date, lang).replace(/ \d{4}$/, ""), time: call.doors, pay: amount ? payLine : copy.feed.payTypes[call.payType] })}
        artist={artist}
        missing={missing}
        equipment={equipment}
        venueTags={[...venueTags]}
        onSubmit={(app) => {
          setApplying(false);
          setApplication({ status: "pending", appliedOn: today });
          onApply?.(app);
        }}
      />
    </div>
  );
}

function Section({ icon, title, aside, children }: { icon: LucideIcon; title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-sm">
      <SectionHeading icon={icon} trailing={aside ? <span className="text-label text-muted-foreground">{aside}</span> : undefined}>
        {title}
      </SectionHeading>
      {children}
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse gap-1 [&:nth-child(2)]:items-center [&:nth-child(3)]:items-end">
      <dd className="text-title-sm font-title">{value}</dd>
      <dt className="text-caption text-muted-foreground">{label}</dt>
    </div>
  );
}
