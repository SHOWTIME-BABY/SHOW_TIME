"use client";

import { useState } from "react";
import Link from "next/link";
import { addMinutes, differenceInCalendarDays, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { ArrowLeftIcon, CalendarPlusIcon, CheckIcon, ImageIcon, MapPinIcon, MessageCircleIcon, PhoneIcon, SearchIcon, ShareIcon, UploadIcon, UsersIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { plural } from "@/i18n/app/venue-app";
import { EmptyState } from "@/components/showtime/empty-state";
import { Avatar } from "@/components/showtime/avatar";
import { GroupHeading } from "@/components/showtime/group-heading";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { SectionHeading } from "@/components/showtime/section-heading";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { CountedTextarea } from "@/components/showtime/field";
import { fill, payAmount, subtitle } from "./format";
import type { ArtistGig, Tag } from "./types";

type DropOutReason = "illness" | "member_unavailable" | "double_booked" | "other";

type GigPageProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  gig: ArtistGig;
  /** The act's backline needs, to flag what the venue doesn't have. */
  backline: Tag[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  /** groupChat: the night's group chat in the Inbox, when the venue opened one. */
  hrefs: { back: string; message: string; groupChat?: string };
  /** drop_out_of_gig(application, reason, message). */
  onDropOut?: (drop: { applicationId: string; reason: DropOutReason; message: string }) => void;
  /** Recommendation for an open slot. */
  onRecommend?: (artistId: string) => void;
  /** Every act on Showtime the act can recommend (a server search later). */
  acts: { id: string; name: string; meta: string }[];
  /** Round 2026-12-15-2: the venue hasn't shared the running order yet. The bill lists the acts by
   *  name, with no positions or set times, and « Votre set » says the order is to come. */
  orderHidden?: boolean;
  /** Round 2026-12-15-2, proposal 7: stage order with roles, or billing order (headliner on top, as on a poster). */
  lineupOrder?: "stage" | "billing" | false;
  /** With no poster yet, the « Affiche » section is a dashed area where the act adds it for everyone
   *  (Mía, 15 Dec 2026: "upload", the default). "waiting": waiting for the venue. false: hidden (the look before). */
  posterEmpty?: "waiting" | "upload" | false;
  /** The act added the poster (with posterEmpty "upload", or posterReplace). */
  onPosterUpload?: (file: File) => void;
  /** The act may replace the poster that's there: its own with one poster per act, or the night's
   *  when another act added it (never the venue's). Mía, 15 Dec 2026. */
  posterReplace?: boolean;
  /** Remove the poster without replacing it (with posterReplace, or one the act just added). */
  onPosterRemove?: () => void;
  /** One poster per act: the poster is the act's own (the wording changes). */
  posterOwn?: boolean;
};

const locales = { en: enGB, fr };

// The confirmed gig as the act sees it (Wonder: Artist Gig Page; benchmark artists.md §7: Shazam's
// concert guide, Spotify's lineup). Photo header with the countdown; a guide card with your set,
// load-in / soundcheck / doors, the address with Directions and the pay; the running order with
// open slots you can recommend an act for; what's on stage and what to bring. "Can't play
// anymore?" opens the drop-out sheet (Wonder: Artist Drop Out Sheet, decision 23 Nov 2026).
// A cancelled night stays readable with a banner saying what happened.
export function GigPage({ copy, lang, gig, backline, today, hrefs, onDropOut, onRecommend, acts, orderHidden: hiddenProp, lineupOrder = "billing", posterEmpty = "upload", onPosterUpload, posterReplace = false, posterOwn = false, onPosterRemove }: GigPageProps) {
  const [added, setAdded] = useState<{ name: string; src: string }>();
  const [posterError, setPosterError] = useState<string>();
  const [over, setOver] = useState(false);
  // What the act just added (or replaced) wins over what the page loaded with.
  const [removed, setRemoved] = useState(false);
  const poster = removed ? undefined : (added ?? gig.poster);
  function addPoster(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type) || file.size > 10 * 1024 * 1024) return setPosterError(copy.gig.posterBadType);
    setPosterError(undefined);
    setRemoved(false);
    setAdded({ name: file.name, src: URL.createObjectURL(file) });
    onPosterUpload?.(file);
  }
  const orderHidden = hiddenProp ?? gig.orderShared === false;
  const t = copy.gig;
  const call = gig.application.call;
  const venue = call.venue.name;
  const [dropped, setDropped] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const [recommended, setRecommended] = useState<string | null>(null);

  const days = differenceInCalendarDays(parseISO(call.date), parseISO(today));
  const cancelled = call.status === "cancelled";
  const played = days < 0;
  const upcoming = !played && !cancelled && !dropped;

  const bill = gig.bill
    .filter((act) => !(dropped && act.you))
    .sort(orderHidden ? (a, b) => a.name.localeCompare(b.name) : lineupOrder === "billing" ? (a, b) => (b.setOrder ?? 0) - (a.setOrder ?? 0) : (a, b) => (a.setOrder ?? 99) - (b.setOrder ?? 99));
  const full = call.desiredArtistCount <= bill.length && bill.length > 1;
  const lastOnStage = Math.max(...bill.map((a) => a.setOrder ?? 0));
  // Roles are named only in the stage-order look; in poster order the times say who headlines and
  // nobody is labelled an opener (Mía, round 2026-12-15-2).
  const roleOf = (act: (typeof bill)[number]) => (lineupOrder !== "stage" || !full || orderHidden ? null : act.setOrder === lastOnStage ? t.headliner : act.setOrder === 1 ? t.opener : null);
  const openSlots = Math.max(0, call.desiredArtistCount - bill.length);
  const others = bill.filter((act) => !act.you).map((act) => act.name);

  const dayLong = format(parseISO(call.date), "EEEE d MMMM", { locale: locales[lang] });
  const setEnd = gig.setTime && call.setLengthMinutes ? format(addMinutes(parseISO(`${call.date}T${gig.setTime}`), call.setLengthMinutes), "HH:mm") : null;
  const ordinal = gig.setOrder ? fill(t.ordinals[String(gig.setOrder) as keyof typeof t.ordinals] ?? t.ordinals.other, { n: gig.setOrder }) : null;

  const venueSlugs = new Set(call.venue.equipment.flatMap((group) => group.items.map((item) => item.slug)));
  const missing = backline.filter((need) => !venueSlugs.has(need.slug));
  const pay = payAmount(call, lang);
  const badge = cancelled ? t.cancelled : dropped ? t.droppedOut : played ? t.played : t.onTheBill;

  function addToCalendar() {
    const start = (call.loadIn ?? gig.setTime ?? call.doors).replace(":", "");
    const end = (setEnd ?? gig.setTime ?? call.doors).replace(":", "");
    const date = call.date.replaceAll("-", "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Showtime//Gig//EN",
      "BEGIN:VEVENT",
      `UID:${gig.application.id}@showtime.baby`,
      `DTSTART:${date}T${start}00`,
      `DTEND:${date}T${end}00`,
      `SUMMARY:${venue} · ${subtitle(call)}`,
      `LOCATION:${call.venue.address}`,
      `DESCRIPTION:${fill(t.calendarDescription, { loadIn: call.loadIn ?? "-", doors: call.doors })}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `${venue}-${call.date}.ics` });
    link.click();
    URL.revokeObjectURL(url);
  }

  async function share() {
    const data = { title: `${venue} · ${subtitle(call)}`, url: window.location.href };
    if (navigator.share) await navigator.share(data).catch(() => {});
    else await navigator.clipboard?.writeText(data.url);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col pb-28 md:py-xl">
      <div className="relative">
        {call.venue.coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={call.venue.coverSrc} alt="" className="h-64 w-full object-cover md:rounded-card" />
        ) : (
          <div aria-hidden className="h-64 w-full bg-secondary md:rounded-card" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background md:rounded-card" />
        <div className="absolute inset-x-0 top-0 flex justify-between p-inset-md">
          <Button asChild variant="overlay" size="icon" className="size-10">
            <Link href={hrefs.back} aria-label={t.back}>
              <ArrowLeftIcon aria-hidden className="size-5" />
            </Link>
          </Button>
          <Button variant="overlay" size="icon" className="size-10" onClick={share} aria-label={t.share}>
            <ShareIcon aria-hidden className="size-4.5" />
          </Button>
        </div>
      </div>

      <div className="-mt-12 flex flex-col gap-xl px-inset-md md:px-0">
        <header className="relative flex flex-col gap-2">
          <p className="flex items-center gap-sm">
            <span className={cn("rounded-full px-3 py-1 text-caption font-title", upcoming ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>{badge}</span>
            {upcoming ? <span className="text-label text-muted-foreground">{days === 0 ? t.today : plural(t.inDays, days)}</span> : null}
          </p>
          <h1 className="text-display-sm font-title">{venue}</h1>
          <p className="text-body text-muted-foreground">
            {subtitle(call)} · {dayLong.charAt(0).toUpperCase() + dayLong.slice(1)}
          </p>
        </header>

        {cancelled || dropped ? (
          <Notice role="status">{fill(cancelled ? t.cancelledBanner : t.droppedBanner, { venue })}</Notice>
        ) : null}

        {/* Gig guide (benchmark: Shazam's concert guide). */}
        <section aria-label={t.yourSet} className="flex flex-col divide-y rounded-card bg-card">
          {dropped ? null : (
            <div className="flex items-start justify-between gap-md p-inset-md">
              <div className="flex flex-col gap-1">
                <span className="text-caption text-muted-foreground uppercase">{t.yourSet}</span>
                {orderHidden ? (
                  <>
                    <span className="text-title-sm font-title">{t.orderPending}</span>
                    <span className="text-caption text-muted-foreground">{fill(t.orderPendingHint, { venue })}</span>
                  </>
                ) : gig.setTime ? (
                  <>
                    <span className="text-title-md font-title whitespace-nowrap tabular-nums md:text-title-lg">
                      {gig.setTime}
                      {setEnd ? ` – ${setEnd}` : null}
                    </span>
                    {ordinal && call.setLengthMinutes ? (
                      <span className="text-caption text-muted-foreground">{fill(t.position, { ordinal, total: bill.length + openSlots, n: call.setLengthMinutes })}</span>
                    ) : null}
                  </>
                ) : (
                  <>
                    <span className="text-title-sm font-title">{t.setNotSet}</span>
                    <span className="text-caption text-muted-foreground">{fill(t.setNotSetHint, { venue })}</span>
                  </>
                )}
              </div>
              {upcoming ? (
                <Button variant="outline" size="sm" onClick={addToCalendar} className="shrink-0">
                  <CalendarPlusIcon aria-hidden />
                  {t.addToCalendar}
                </Button>
              ) : null}
            </div>
          )}
          <dl className="grid grid-cols-3 gap-sm p-inset-md">
            {[
              [t.loadIn, call.loadIn],
              [t.soundcheck, dropped || orderHidden ? undefined : gig.soundcheck],
              [t.doors, call.doors],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse gap-1">
                <dd className={cn("text-title-sm font-title tabular-nums", value ? null : "text-muted-foreground")}>{value ?? t.notSet}</dd>
                <dt className="text-caption text-muted-foreground">{label}</dt>
              </div>
            ))}
          </dl>
          <div className="flex items-center gap-sm p-inset-md">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-secondary">
              <MapPinIcon className="size-5 text-primary" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-body">{call.venue.address}</span>
              {call.venue.loadInNotes ? <span className="text-caption text-muted-foreground">{call.venue.loadInNotes}</span> : null}
            </span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(call.venue.address)}`}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 text-label font-title text-primary hover:underline"
            >
              {t.directions}
              <span className="sr-only"> {t.newTab}</span>
            </a>
          </div>
          {gig.nightContact && !dropped ? (
            <div className="flex items-center justify-between gap-md p-inset-md">
              <div className="flex flex-col gap-0.5">
                <span className="text-caption text-muted-foreground">{t.onTheNight}</span>
                <span className="text-body">{[gig.nightContact.name, gig.nightContact.role].filter(Boolean).join(", ")}</span>
              </div>
              {gig.nightContact.phone && upcoming ? (
                <Button asChild variant="outline" size="sm">
                  <a href={`tel:${gig.nightContact.phone.replace(/\s/g, "")}`}>
                    <PhoneIcon aria-hidden />
                    {fill(t.call, { name: gig.nightContact.name })}
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
          <div className="flex flex-col gap-1 p-inset-md">
            <span className="text-body">
              {[pay ? `${copy.feed.payTypes[call.payType]} · ${pay}` : copy.feed.payTypes[call.payType], call.payTiming && call.payType !== "other" ? (call.payTiming === "on_the_night" ? t.paidOnTheNight : t.paidAfter) : null].filter(Boolean).join(", ")}
            </span>
            {call.perks.length ? <span className="text-caption text-muted-foreground">{call.perks.join(" · ")}</span> : null}
          </div>
        </section>

        {/* Running order: the whole bill (one shared Booking), open slots as dashed rows. */}
        <section className="flex flex-col gap-sm">
          <SectionHeading trailing={<span className="text-label text-muted-foreground">{fill(t.confirmedCount, { n: bill.length, total: bill.length + openSlots })}</span>}>
            {orderHidden || lineupOrder === "billing" ? t.lineupTitle : t.runningOrder}
          </SectionHeading>
          <ListCard as={orderHidden ? "ul" : "ol"} aria-label={orderHidden || lineupOrder === "billing" ? t.lineupTitle : t.runningOrder}>
            {bill.map((act, i) => (
              <ListCardItem key={act.name} current={act.you} className={cn(lineupOrder && roleOf(act) === t.headliner && "bg-primary/5")}>
                {orderHidden || lineupOrder === "billing" ? null : <span className={cn("w-4 text-label tabular-nums", act.you ? "text-primary" : "text-muted-foreground")}>{i + 1}</span>}
                <Avatar kind="act" name={act.name} src={act.photoSrc} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body">
                    {act.name}
                    {act.you ? <span className="text-muted-foreground"> · {t.you}</span> : null}
                  </span>
                  <span className="truncate text-caption text-muted-foreground">{act.meta}</span>
                  {roleOf(act) ? <span className="text-caption font-title text-primary">{roleOf(act)}</span> : null}
                </span>
                {act.setTime && !orderHidden && lineupOrder === "billing" ? <span className={cn("text-label tabular-nums", act.you ? "font-title" : "text-muted-foreground")}>{fill(t.onAt, { time: act.setTime })}</span> : null}
                {act.setTime && !orderHidden && lineupOrder !== "billing" ? <span className={cn("text-label tabular-nums", act.you ? "font-title" : "text-muted-foreground")}>{act.setTime}</span> : null}
              </ListCardItem>
            ))}
            {Array.from({ length: openSlots }, (_, i) => (
              <ListCardItem key={`open-${i}`}>
                <span className="w-4 text-label text-muted-foreground tabular-nums">{bill.length + i + 1}</span>
                <span aria-hidden className="size-10 shrink-0 rounded-full border border-dashed border-muted-foreground/60" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-body">{t.openSlot}</span>
                  {upcoming && i === 0 ? <span className="text-caption text-muted-foreground">{t.openSlotHint}</span> : null}
                </span>
                {upcoming && i === 0 ? (
                  recommended ? (
                    <CheckIcon aria-hidden className="size-4 text-primary" />
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setRecommendOpen(true)}>
                      {t.recommend}
                    </Button>
                  )
                ) : null}
              </ListCardItem>
            ))}
          </ListCard>
          {recommended ? (
            <p role="status" className="text-label text-primary">
              {fill(t.recommendSheet.done, { venue, name: recommended })}
            </p>
          ) : null}
        </section>

        {!poster && posterEmpty && !dropped ? (
          <section aria-labelledby="gig-poster" className="flex flex-col gap-sm">
            <SectionHeading id="gig-poster">{t.poster}</SectionHeading>
            {posterEmpty === "upload" ? (
              <label
                data-over={over}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(false);
                  addPoster(e.dataTransfer.files?.[0]);
                }}
                className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-card border border-dashed px-md py-lg text-center transition hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 data-[over=true]:border-primary data-[over=true]:bg-primary/5"
              >
                <UploadIcon aria-hidden className="mb-1 size-5 text-muted-foreground" />
                <span className="text-label font-title text-primary">{posterOwn ? t.posterUploadOwn : t.posterUpload}</span>
                <span className="max-w-sm text-caption text-muted-foreground">{fill(posterOwn ? t.posterUploadOwnHint : t.posterUploadHint, { venue: call.venue.name })}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => addPoster(e.target.files?.[0])} />
              </label>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1 rounded-card border border-dashed px-md py-lg text-center">
                <ImageIcon aria-hidden className="mb-1 size-5 text-muted-foreground" />
                <p className="max-w-sm text-label text-muted-foreground">{fill(t.posterNone, { venue: call.venue.name })}</p>
              </div>
            )}
            {posterError ? (
              <p role="alert" className="text-caption text-destructive">
                {posterError}
              </p>
            ) : null}
          </section>
        ) : null}

        {poster && !dropped ? (
          <section aria-labelledby="gig-poster" className="flex flex-col gap-sm">
            <SectionHeading id="gig-poster">{t.poster}</SectionHeading>
            <div className="flex items-center gap-md rounded-card bg-card p-inset-md">
              {/\.pdf$/i.test(poster.name) ? (
                <span aria-hidden className="flex h-28 w-20 shrink-0 items-center justify-center rounded-sm bg-secondary text-caption font-title text-muted-foreground">PDF</span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={poster.src} alt="" className="h-28 w-20 shrink-0 rounded-sm object-cover" />
              )}
              <div className="flex flex-col gap-sm">
                {added ? <p className="text-caption font-title text-primary">{t.posterYours}</p> : null}
                {t.posterIntro ? <p className="text-label text-muted-foreground">{posterOwn ? t.posterOwnIntro : t.posterIntro}</p> : null}
                <div className="flex flex-wrap gap-xs">
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <a href={poster.src} download={poster.name}>
                      {t.downloadPoster}
                    </a>
                  </Button>
                  {(posterReplace || added) && onPosterUpload ? (
                    <Button asChild variant="ghost" size="sm" className="w-fit has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
                      <label>
                        {t.posterReplace}
                        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => addPoster(e.target.files?.[0])} />
                      </label>
                    </Button>
                  ) : null}
                  {(posterReplace || added) && onPosterRemove ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-fit"
                      onClick={() => {
                        setRemoved(true);
                        setAdded(undefined);
                        onPosterRemove();
                      }}
                    >
                      {t.posterRemove}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
            {posterError ? (
              <p role="alert" className="text-caption text-destructive">
                {posterError}
              </p>
            ) : null}
          </section>
        ) : null}

        {gig.groupChat && hrefs.groupChat && !dropped ? (
          <section aria-labelledby="gig-group-chat" className="flex flex-col gap-sm">
            <SectionHeading id="gig-group-chat">{t.groupChat}</SectionHeading>
            <div className="flex flex-col gap-sm rounded-card bg-card p-inset-md">
              <p className="text-caption text-muted-foreground">{fill(t.groupChatIntro, { venue: call.venue.name })}</p>
              <p className="flex items-baseline gap-2 text-label">
                <span className={cn("min-w-0 flex-1 truncate", gig.groupChat.unread ? "text-foreground" : "text-muted-foreground")}>{gig.groupChat.preview}</span>
                <span className="shrink-0 text-caption text-muted-foreground">{gig.groupChat.time}</span>
                {gig.groupChat.unread ? (
                  <span className="size-1.5 shrink-0 self-center rounded-full bg-primary">
                    <span className="sr-only">({t.unread})</span>
                  </span>
                ) : null}
              </p>
              <Button asChild variant="outline" size="sm" className="w-fit">
                <Link href={hrefs.groupChat}>
                  <UsersIcon aria-hidden />
                  {t.openGroupChat}
                </Link>
              </Button>
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-sm">
          <SectionHeading>{t.onStage}</SectionHeading>
          {missing.length && !dropped ? (
            <Notice tone="warning">{fill(missing.length === 1 ? t.bring : t.bringMany, { items: missing.map((m) => m.label.toLowerCase()).join(", "), venue })}</Notice>
          ) : null}
          <dl className="flex flex-col divide-y rounded-card bg-card">
            {call.venue.equipment.map((group) => (
              <div key={group.category} className="flex items-start justify-between gap-md px-inset-md py-3">
                <dt className="text-label text-muted-foreground">{group.category}</dt>
                <dd className="text-right text-label">{group.items.map((item) => gig.gearDetails[item.slug] ?? item.label).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        {upcoming ? (
          <button type="button" onClick={() => setDropOpen(true)} className="self-center text-label text-muted-foreground underline underline-offset-4 hover:text-foreground">
            {fill(t.cantPlay, { venue })}
          </button>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background px-inset-md py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:sticky md:mt-xl md:rounded-card md:border">
        <Button asChild size="lg" className="w-full">
          <Link href={hrefs.message}>
            <MessageCircleIcon aria-hidden />
            {fill(t.message, { venue })}
          </Link>
        </Button>
      </div>

      <DropOutSheet
        open={dropOpen}
        onOpenChange={setDropOpen}
        copy={copy}
        lang={lang}
        gig={gig}
        others={others}
        messageHref={hrefs.message}
        onConfirm={(reason, message) => {
          onDropOut?.({ applicationId: gig.application.id, reason, message });
          setDropped(true);
          setDropOpen(false);
          window.scrollTo({ top: 0 });
        }}
      />

      <Dialog open={recommendOpen} onOpenChange={setRecommendOpen}>
        <RecommendDialog
          copy={copy}
          venue={venue}
          following={gig.following}
          acts={acts}
          onRecommend={(id, name) => {
            onRecommend?.(id);
            setRecommended(name);
            setRecommendOpen(false);
          }}
        />
      </Dialog>
    </div>
  );
}

type DropOutSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  copy: ArtistAppCopy;
  lang: Locale;
  gig: ArtistGig;
  /** The other acts on the bill, by name. */
  others: string[];
  messageHref: string;
  onConfirm: (reason: DropOutReason, message: string) => void;
};

// Dropping out (Wonder: Artist Drop Out Sheet). Says what happens before asking anything; a
// reason and a message are required (drop_out_of_gig); "Keep my spot" is the main button. The
// drop-out button is never greyed: pressing it early says what's missing (Mía, 15 Dec 2026: a
// greyed button with no reason given read as broken).
function DropOutSheet({ open, onOpenChange, copy, lang, gig, others, messageHref, onConfirm }: DropOutSheetProps) {
  const t = copy.gig.dropOut;
  const call = gig.application.call;
  const venue = call.venue.name;
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [tried, setTried] = useState(false);
  const date = format(parseISO(call.date), "EEE d MMM", { locale: locales[lang] });
  const ready = reason && message.trim();
  const reasons = Object.entries(t.reasons).map(([value, label]) => ({ value, label }));
  const and = lang === "fr" ? " et " : " and ";
  const acts = others.length > 1 ? `${others.slice(0, -1).join(", ")}${and}${others[others.length - 1]}` : others[0];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[92dvh] gap-lg overflow-y-auto rounded-t-card p-inset-lg md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:max-h-[88dvh] md:w-full md:max-w-xl md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-card md:border">
        <div className="flex flex-col gap-1">
          <SheetTitle className="text-title-lg font-title">{fill(t.title, { title: subtitle(call) })}</SheetTitle>
          <SheetDescription className="text-label text-muted-foreground">{fill(gig.setTime ? t.line : t.lineNoSet, { venue, date, time: gig.setTime ?? "" })}</SheetDescription>
        </div>

        <div className="flex flex-col gap-2 rounded-card bg-card p-inset-md">
          <h3 className="text-label font-title">{t.next}</h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-label text-muted-foreground marker:text-muted-foreground">
            <li>{fill(t.told, { venue })}</li>
            <li>{t.reopens}</li>
            {acts ? <li>{fill(t.others, { acts })}</li> : null}
          </ul>
        </div>

        <div className="flex flex-col gap-sm">
          <h3 id="drop-out-why" className="text-label font-title">{fill(t.why, { venue })}</h3>
          <ChoiceChips type="single" aria-labelledby="drop-out-why" options={reasons} value={reason} onValueChange={setReason} />
          {tried && !reason ? (
            <p role="alert" className="text-caption text-error">
              {t.needReason}
            </p>
          ) : null}
          <CountedTextarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} placeholder={t.placeholder} aria-label={t.message} aria-describedby="drop-out-only" aria-invalid={tried && !message.trim() ? true : undefined} />
          {tried && !message.trim() ? (
            <p role="alert" className="text-caption text-error">
              {fill(t.needMessage, { venue })}
            </p>
          ) : null}
          <p id="drop-out-only" className="text-caption text-muted-foreground">
            {fill(t.onlyVenue, { venue })}
          </p>
        </div>

        <div className="flex flex-col gap-sm">
          <Button variant="secondary" size="lg" onClick={() => (ready ? onConfirm(reason as DropOutReason, message.trim()) : setTried(true))}>
            {t.confirm}
          </Button>
          <Button size="lg" onClick={() => onOpenChange(false)}>
            {t.keep}
          </Button>
          <Link href={messageHref} className="self-center text-label text-muted-foreground underline underline-offset-4 hover:text-foreground">
            {fill(t.messageFirst, { venue })}
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Recommending an act for an open slot (Recommendation): any act on Showtime, found by name; the
// acts you follow (ArtistFollow) are the first suggestions (decision 25 Nov 2026). The venue
// reviews it; the act isn't told until it's approved.
function RecommendDialog({ copy, venue, following, acts, onRecommend }: { copy: ArtistAppCopy; venue: string; following: ArtistGig["following"]; acts: GigPageProps["acts"]; onRecommend: (id: string, name: string) => void }) {
  const t = copy.gig.recommendSheet;
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const words = query.trim().toLowerCase();
  const shown = words ? acts.filter((a) => a.name.toLowerCase().includes(words)) : following;
  const act = [...following, ...acts].find((a) => a.id === picked);

  return (
    <DialogContent className="gap-lg sm:max-w-110">
      <div className="flex flex-col gap-2">
        <DialogTitle className="text-title-md font-title">{t.title}</DialogTitle>
        <DialogDescription className="text-label text-muted-foreground">{fill(t.description, { venue })}</DialogDescription>
      </div>
      <div className="relative">
        <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search} className="pl-11" />
      </div>
      <div className="flex min-h-40 flex-col gap-sm">
        {shown.length ? (
          <>
            <GroupHeading as="h3">{words ? t.results : t.from}</GroupHeading>
            <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
              {shown.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    aria-pressed={picked === a.id}
                    onClick={() => setPicked(a.id)}
                    className="flex w-full items-center justify-between rounded-card border border-transparent px-3 py-2.5 text-left outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary/10"
                  >
                    <span className="flex flex-col">
                      <span className="text-body">{a.name}</span>
                      <span className="text-caption text-muted-foreground">{a.meta}</span>
                    </span>
                    {picked === a.id ? <CheckIcon aria-hidden className="size-4 text-primary" /> : null}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <EmptyState size="inline" className="text-center">{words ? fill(t.noMatch, { q: query.trim() }) : t.none}</EmptyState>
        )}
      </div>
      <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button variant="ghost">{t.cancel}</Button>
        </DialogClose>
        <Button disabled={!act} onClick={() => act && onRecommend(act.id, act.name)}>
          {act ? fill(t.send, { name: act.name }) : t.title}
        </Button>
      </div>
    </DialogContent>
  );
}
