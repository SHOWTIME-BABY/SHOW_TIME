"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownIcon, ArrowUpIcon, BellIcon, Building2Icon, CircleAlertIcon, ClockIcon, DownloadIcon, EyeOffIcon, GripVerticalIcon, ImageIcon, MoreHorizontalIcon, CheckIcon, ChevronRightIcon, EuroIcon, MapPinIcon, MegaphoneIcon, MessageCircleIcon, PhoneIcon, SendIcon, SparklesIcon, SpeakerIcon, UploadIcon, UserPlusIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { VenueGigCopy } from "@/i18n/app/venue-gig";
import { CommKit, missingFromKit, type ActKit } from "./comm-kit";
import { plural } from "@/i18n/app/venue-app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/showtime/field";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/showtime/avatar";
import { LineupSlots } from "@/components/showtime/lineup-slots";
import { SectionHeading } from "@/components/showtime/section-heading";
import { SettingsRow } from "@/components/showtime/settings-row";
import { ListCard } from "@/components/showtime/list-card";
import { cn } from "@/lib/utils";

export type GigAct = { id: string; name: string; meta: string; photoSrc?: string; soundcheck?: string; messageHref: string; kit?: ActKit; /** This act's own set length, when the venue gave it one. */ setLength?: number; /** Its own poster, when the Date has one per act. */ poster?: { name: string; src?: string } };
/** A slot's set, "21:30" – "22:15"; both "" until the venue sets the time (end "" without a set length). */
export type GigSlot = { start: string; end: string };

export type VenueGigData = {
  title: string;
  /** Days until the night (0 = tonight). */
  daysUntil: number;
  /** One per act wanted, in running order. */
  slots: GigSlot[];
  /** Confirmed acts in running order; slots past the last act are open. */
  acts: GigAct[];
  shortlisted: number;
  pending: number;
  schedule: { loadIn?: string; soundchecks?: string; doors: string; firstSet?: string; curfew?: string };
  /** Each set's length, chosen when the Call was posted; changed from Edit the Call. */
  setLengthMinutes?: number;
  /** When the venue shared the running order with the acts (decision 15 Dec 2026); unset: not yet. */
  orderSharedAt?: string;
  /** The venue already keeps usual times, so the times window doesn't offer to keep them again. */
  usualTimesKept?: boolean;
  /** The venue's usual changeover and soundcheck lengths, in minutes (Profil), for suggested times. */
  usualGaps?: { changeover?: number; soundcheck?: number };
  /** The headliner's set when it differs (round 2026-12-15-2, proposal 8). */
  headlinerLengthMinutes?: number;
  /** Acts recommended for the open slot by acts on the bill, not reviewed yet (Recommendation, pending_review). */
  recommendations?: { id: string; name: string; meta: string; photoSrc?: string; by: string }[];
  riders: { in: number; total: number };
  /** The poster for the night, shared with the acts on the bill (review 28 Nov 2026). */
  poster?: { name: string; src?: string };
  /** One poster per act (the venue's setting): each act's is on GigAct.poster. */
  posterPerAct?: boolean;
  /** Only the venue adds posters (its switch; off by default). */
  postersVenueOnly?: boolean;
  /** The act on the bill who added the night's poster. */
  posterAddedBy?: string;
  actsSee: { address: string; loadInNotes?: string; backline: string; pay: string; payTiming?: "on_the_night" | "after_the_night"; contact?: { name: string; role?: string } };
  /** An act dropped out recently (Wonder: Venue Drop Out Notice). */
  dropOut?: {
    name: string;
    slot: GigSlot;
    ago: string;
    reason: "illness" | "member_unavailable" | "double_booked" | "other";
    message: string;
    replyHref: string;
    /** Someone already shortlisted the venue can confirm in one tap. */
    suggestion?: { name: string; meta: string };
    otherApplicants: number;
  };
  hrefs: { applicants: string; edit: string; profile: string };
};

type GigOverviewProps = {
  copy: VenueGigCopy;
  /** For lists in the comm kit ("a bio and photos"). */
  lang?: Locale;
  gig: VenueGigData;
  onConfirmSuggestion?: () => void;
  onGoWithFewer?: () => void;
  /** The new running order (act ids); the database moves the set times with them. */
  onReorder?: (actIds: string[]) => void;
  /** Uploads the poster (posters bucket, under the Call's id) and records it on the Call. */
  onPosterChange?: (file: File) => void;
  /** Downloads one act's comm kit (bio, photos, links) as a zip. */
  onDownloadKit?: (actId: string) => void;
  /** Sends `message` in the act's thread, asking for what's missing from its kit. */
  onRequestKit?: (actId: string, message: string) => void;
  /** Saves each act's set and soundcheck time ("" = not decided); false keeps the dialog open with an error. */
  onSetTimes?: (times: { id: string; setTime: string; soundcheck: string; setLength?: number }[]) => Promise<boolean>;
  /** Shares the running order with the acts; resolves false when it failed. */
  onShareOrder?: () => Promise<boolean>;
  /** Review round 2026-12-15-1 (Mía's test, 15 Dec 2026), each proposal on its own so a round can
   *  show it before and after. times (decided, on unless false): « Ajouter les horaires » while
   *  none are set, and the set length in the dialog. poster and kit: still being decided (round
   *  2026-12-15-2). */
  proposed?: {
    times?: boolean;
    poster?: boolean;
    kit?: boolean;
    /** Round 2026-12-15-2 (decided: "button", the default). false: the look before, for the round's record. */
    suggestTimes?: "button" | "prefill" | false;
    /** Round 2026-12-15-2 (decided: "share", the default). The acts see the order once the venue shares it. */
    order?: "share" | "withTimes" | false;
    /** Round 2026-12-15-2. The poster's empty state: a dashed zone under its checklist row, or its own card. */
    posterZone?: "row" | "card";
    /** Round 2026-12-15-2. The kits: a status badge plus « Voir le kit » on each act, or their own checklist card. */
    kitLayout?: "badge" | "checklist";
    /** Round 2026-12-15-2. Recommended acts in the open slot, to offer the slot or dismiss. */
    recommendations?: boolean;
    /** Round 2026-12-15-2, proposal 6: the times window offers to keep these times as the venue's usual ones. */
    rememberTimes?: boolean;
    /** Round 2026-12-15-2, proposal 7 (decided: "stage", the default): roles named, the headliner stressed. */
    lineupOrder?: "stage" | "billing" | false;
    /** Round 2026-12-15-2, proposal 8 (decided, the default): a length per act in the times window. */
    perActLength?: boolean;
    /** Round 2026-12-15-3 (decided: "tab", the default): the poster and press kits move to their own
     *  « Communication » tab (CommunicationPanel). "section": a card on this page. false: the look before. */
    communication?: "section" | "tab" | false;
  };
  /** Offers the open slot to a recommended act (approve_recommendation), or dismisses it. */
  onRecommendation?: (id: string, approve: boolean) => void;
  /** Keeps the saved times as the venue's usual ones (venue profile, « Le soir du concert »). */
  onRememberTimes?: () => void;
};

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

// A Call's Overview tab for the venue (Wonder: Venue Desktop Gig Page; decision 21 Nov 2026: a
// running order, an hour-by-hour schedule and a "Before the night" checklist, Turo). The running
// order moves with arrow buttons rather than drag and drop, so it works with a keyboard and a screen
// reader; each slot keeps its time. "What the acts see" is their Gig page in one card. When an act
// drops out, the notice comes first, with the quickest way to fill the slot.
export function GigOverview({ copy: t, lang = "en", gig, onConfirmSuggestion, onGoWithFewer, onReorder, onPosterChange, onDownloadKit, onRequestKit, onSetTimes, onRecommendation, onRememberTimes, onShareOrder, proposed: given = {} }: GigOverviewProps) {
  // Round 2026-12-15-2's decisions are the defaults; a round story passes false to show the look before.
  // The times window offers to keep the times as usual ones until the venue keeps some.
  const proposed = { suggestTimes: "button" as const, order: "share" as const, lineupOrder: "stage" as const, perActLength: true, communication: "tab" as const, rememberTimes: !gig.usualTimesKept, ...given };
  const [acts, setActs] = useState(gig.acts);
  const [openKit, setOpenKit] = useState<string | null>(null);
  const listFormat = new Intl.ListFormat(lang, { type: "conjunction" });
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [poster, setPoster] = useState(gig.poster);
  const [posterError, setPosterError] = useState<string | undefined>();
  const [settingTimes, setSettingTimes] = useState(false);
  const slotText = (slot: GigSlot) => (slot.start ? (slot.end ? `${slot.start} – ${slot.end}` : slot.start) : t.lineup.noTime);
  const total = gig.slots.length;
  const openSlots = gig.slots.slice(acts.length);
  const timesSet = acts.length > 0 && gig.slots.every((s) => s.start);
  const soundchecksSet = acts.length > 0 && acts.every((a) => a.soundcheck);
  const noTimesYet = !gig.slots.some((s) => s.start) && !acts.some((a) => a.soundcheck);
  const timesLook = proposed.times !== false;
  const [orderShared, setOrderShared] = useState(!!gig.orderSharedAt);
  const [sharing, setSharing] = useState(false);
  async function shareOrder() {
    if (!onShareOrder) return setOrderShared(true);
    setSharing(true);
    const ok = await onShareOrder().catch(() => false);
    setSharing(false);
    if (ok) setOrderShared(true);
  }
  const [recommendations, setRecommendations] = useState(gig.recommendations ?? []);
  const kitsIn = acts.filter((a) => a.kit && !missingFromKit(a.kit).length).length;

  function pickPoster(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type) || file.size > 10 * 1024 * 1024) return setPosterError(t.checklist.posterBadType);
    setPosterError(undefined);
    setPoster({ name: file.name, src: URL.createObjectURL(file) });
    onPosterChange?.(file);
  }

  function move(from: number, to: number) {
    if (from === to) return;
    const next = [...acts];
    const [act] = next.splice(from, 1);
    next.splice(to, 0, act);
    setActs(next);
    setAnnouncement(fill(t.lineup.moved, { name: act.name, n: to + 1 }));
    onReorder?.(next.map((a) => a.id));
  }

  const checklist = [
    { label: t.checklist.runningOrder, done: timesSet },
    { label: t.checklist.soundchecks, done: soundchecksSet },
    { label: t.checklist.fillSlot, done: openSlots.length === 0, aside: openSlots.length ? fill(t.checklist.left, { n: openSlots.length }) : undefined, warn: true, href: gig.hrefs.applicants },
    { label: t.checklist.riders, done: gig.riders.in >= gig.riders.total, aside: fill(t.checklist.ridersCount, gig.riders) },
    ...(proposed.communication ? [] : [{ label: t.checklist.poster, done: !!poster, aside: proposed.poster || proposed.posterZone ? undefined : t.checklist.optional, poster: true }]),
  ];

  return (
    <div className="grid items-start gap-lg px-inset-lg py-lg xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col gap-xl">
        {gig.dropOut ? <DropOutNotice copy={t} gig={gig} onConfirm={onConfirmSuggestion} onGoWithFewer={onGoWithFewer} /> : null}

        <section aria-labelledby="gig-lineup" className="flex flex-col gap-md">
          <div className="flex flex-wrap items-end justify-between gap-md">
            <div className="flex flex-col gap-1">
              <SectionHeading id="gig-lineup">{t.lineup.title}</SectionHeading>
              <p className="text-label text-muted-foreground">{proposed.lineupOrder === "stage" ? t.lineup.stageHint : proposed.lineupOrder === "billing" ? t.lineup.billingHint : proposed.order ? t.lineup.hintDrag : t.lineup.hint}</p>
            </div>
            <div className="flex flex-wrap items-center gap-md">
              <LineupSlots total={total} confirmed={acts.length} shortlisted={gig.shortlisted} label={fill(t.lineup.count, { confirmed: acts.length, total })} />
              {onSetTimes && acts.length ? (
                <Button variant={timesLook && noTimesYet ? "default" : "outline"} size="sm" onClick={() => setSettingTimes(true)}>
                  <ClockIcon aria-hidden />
                  {timesLook && noTimesYet ? t.times.add : t.times.open}
                </Button>
              ) : null}
            </div>
          </div>
          {proposed.order && acts.length ? (
            <div className="flex flex-wrap items-center justify-between gap-sm rounded-card bg-secondary px-3 py-2.5">
              <p className="flex items-center gap-sm text-label">
                {orderShared ? <CheckIcon aria-hidden className="size-4 shrink-0 text-success" /> : <EyeOffIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
                {orderShared ? t.lineup.shared : proposed.order === "share" ? t.lineup.notShared : t.lineup.sharesWithTimes}
              </p>
              {proposed.order === "share" && !orderShared ? (
                <Button size="sm" onClick={shareOrder} disabled={sharing}>
                  <SendIcon aria-hidden />
                  {t.lineup.share}
                </Button>
              ) : null}
            </div>
          ) : null}
          <ol aria-labelledby="gig-lineup" className="flex flex-col gap-sm">
            {(proposed.lineupOrder === "billing" ? [...acts].reverse() : acts).map((act, k) => {
              // In billing order the list is reversed; i stays the act's place on stage.
              const i = proposed.lineupOrder === "billing" ? acts.length - 1 - k : k;
              const role = proposed.lineupOrder && acts.length > 1 && openSlots.length === 0 ? (i === acts.length - 1 ? "headliner" : i === 0 ? "opener" : null) : null;
              return (
              <li
                key={act.id}
                draggable
                onDragStart={(event) => {
                  setDragging(i);
                  event.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(event) => {
                  if (dragging === null) return;
                  event.preventDefault();
                  setOver(i);
                }}
                onDrop={(event) => {
                  if (dragging === null) return;
                  event.preventDefault();
                  move(dragging, i);
                  setDragging(null);
                  setOver(null);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  setOver(null);
                }}
                data-dragging={dragging === i}
                data-over={over === i && dragging !== i}
                className={cn("flex flex-col gap-sm rounded-card border bg-card p-3 transition data-[dragging=true]:opacity-40 data-[over=true]:ring-2 data-[over=true]:ring-primary", role === "headliner" && "border-primary/50 bg-primary/5")}
              >
                <div className="flex items-center gap-sm">
                {/* Drag with a mouse; the ⋯ menu has the same moves for keyboards and screen readers (as PhotoGrid). */}
                <GripVerticalIcon aria-hidden className="size-5 shrink-0 cursor-grab text-muted-foreground max-md:hidden" />
                {proposed.lineupOrder === "billing" ? null : <span className="w-5 text-center text-title-sm font-title tabular-nums">{i + 1}</span>}
                <Avatar kind="act" size={role === "headliner" && proposed.lineupOrder === "billing" ? "xl" : "lg"} name={act.name} src={act.photoSrc} className="max-md:hidden" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body font-title">{act.name}</span>
                  <span className="truncate text-caption text-muted-foreground max-md:hidden">{act.meta}</span>
                  {proposed.kit && act.kit ? <KitStatus copy={t.kit} kit={act.kit} list={(items) => listFormat.format(items)} /> : null}
                  {role ? <span className="text-caption font-title text-primary">{role === "headliner" ? t.lineup.headliner : t.lineup.opener}</span> : null}
                  {!proposed.lineupOrder && proposed.order && acts.length > 1 && (i === 0 || i === acts.length - 1) && openSlots.length === 0 ? (
                    <span className="text-caption font-title text-primary">{i === 0 ? t.lineup.opener : t.lineup.headliner}</span>
                  ) : null}
                  {/* Phones (Wonder: Venue Mobile Gig Page): the set and soundcheck under the name. */}
                  <span className="truncate text-caption text-muted-foreground tabular-nums md:hidden">
                    {[slotText(gig.slots[i]), act.soundcheck ? fill(t.lineup.soundcheck, { time: act.soundcheck }).toLowerCase() : null].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="flex flex-col items-end text-label tabular-nums max-md:hidden">
                  <span className={cn("font-title", !gig.slots[i].start && "text-muted-foreground")}>{proposed.lineupOrder === "billing" && gig.slots[i].start ? fill(t.lineup.onAt, { time: gig.slots[i].start }) : slotText(gig.slots[i])}</span>
                  {act.soundcheck ? <span className="text-caption text-muted-foreground">{fill(t.lineup.soundcheck, { time: act.soundcheck })}</span> : null}
                </span>
                <Badge variant="secondary" className="text-status-application-accepted max-lg:hidden">
                  {t.lineup.confirmed}
                </Badge>
                {act.kit && proposed.kitLayout === "badge" ? (
                  <span className={cn("flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-caption font-title max-sm:hidden", missingFromKit(act.kit).length ? "bg-warning/16 text-warning" : "bg-success/16 text-success")}>
                    {missingFromKit(act.kit).length ? <CircleAlertIcon aria-hidden className="size-3.5" /> : <CheckIcon aria-hidden className="size-3.5" />}
                    {t.kit.open} · {missingFromKit(act.kit).length ? fill(t.kit.badgeMissing, { n: missingFromKit(act.kit).length }) : t.kit.badgeComplete}
                  </span>
                ) : null}
                {act.kit && proposed.kitLayout !== "checklist" && !proposed.communication ? (
                  <Button
                    variant={openKit === act.id ? "secondary" : "outline"}
                    size="sm"
                    className="relative shrink-0"
                    aria-expanded={openKit === act.id}
                    aria-controls={`kit-${act.id}`}
                    aria-label={proposed.kitLayout === "badge" ? `${t.kit.view} · ${act.name}` : fill(t.kit.label, { name: act.name })}
                    onClick={() => setOpenKit(openKit === act.id ? null : act.id)}
                  >
                    <MegaphoneIcon aria-hidden />
                    <span className="max-sm:hidden">{proposed.kitLayout === "badge" ? t.kit.view : t.kit.open}</span>
                    {!proposed.kit && !proposed.kitLayout && missingFromKit(act.kit).length ? <span aria-hidden className="absolute -top-1 -right-1 size-2.5 rounded-full bg-warning" /> : null}
                  </Button>
                ) : null}
                <Button asChild variant="outline" size="icon" className="shrink-0">
                  <Link href={act.messageHref} aria-label={fill(t.lineup.message, { name: act.name })}>
                    <MessageCircleIcon aria-hidden />
                  </Link>
                </Button>
                {acts.length > 1 ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" aria-label={fill(t.lineup.more, { name: act.name })}>
                        <MoreHorizontalIcon aria-hidden />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem disabled={i === 0} onSelect={() => move(i, i - 1)}>
                        <ArrowUpIcon aria-hidden />
                        {t.lineup.earlier}
                      </DropdownMenuItem>
                      <DropdownMenuItem disabled={i === acts.length - 1} onSelect={() => move(i, i + 1)}>
                        <ArrowDownIcon aria-hidden />
                        {t.lineup.later}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
                </div>
                {act.kit && openKit === act.id ? (
                  <CommKit
                    id={`kit-${act.id}`}
                    name={act.name}
                    kit={act.kit}
                    copy={t.kit}
                    list={(items) => listFormat.format(items)}
                    onDownload={() => onDownloadKit?.(act.id)}
                    onRequest={(message) => onRequestKit?.(act.id, message)}
                    sendIcon={proposed.kit}
                  />
                ) : null}
              </li>
              );
            })}
            {openSlots.map((slot, i) => {
              // Slots without a time yet all read "": the dropped act's slot is then the first open one.
              const dropped = gig.dropOut && (slot.start ? gig.dropOut.slot.start === slot.start : i === 0);
              return (
                <li key={`open-${acts.length + i}`} className={cn("flex items-center gap-sm rounded-card border border-dashed p-3", dropped && "border-status-availability-open/60")}>
                  <span className="w-5 shrink-0 max-md:hidden" />
                  <span className="w-5 text-center text-title-sm font-title tabular-nums">{acts.length + i + 1}</span>
                  <span aria-hidden className={cn("flex size-12 shrink-0 max-md:hidden items-center justify-center rounded-full border border-dashed", dropped ? "border-status-availability-open" : "border-muted-foreground/60")}>
                    <UserPlusIcon className="size-4 text-muted-foreground" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-body font-title">{t.lineup.openSlot}</span>
                    <span className={cn("text-caption", dropped ? "text-status-availability-open" : "text-muted-foreground", !dropped && "max-md:hidden")}>
                      {dropped ? fill(t.lineup.droppedToday, { name: gig.dropOut!.name }) : fill(t.lineup.openSlotLine, { shortlisted: gig.shortlisted, pending: gig.pending })}
                    </span>
                    <span className="text-caption text-muted-foreground tabular-nums md:hidden">{slotText(slot)}</span>
                  </span>
                  <span className={cn("text-label font-title tabular-nums max-md:hidden", !slot.start && "text-muted-foreground")}>{slotText(slot)}</span>
                  {i === 0 ? (
                    <Button asChild size={proposed.recommendations && recommendations.length ? "sm" : "sm"} variant={proposed.recommendations && recommendations.length ? "outline" : "default"}>
                      <Link href={gig.hrefs.applicants}>{t.lineup.review}</Link>
                    </Button>
                  ) : null}
                </li>
              );
            })}
            {proposed.recommendations && openSlots.length
              ? recommendations.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center gap-sm rounded-card border border-primary/40 bg-primary/5 p-3">
                    <span className="w-5 shrink-0 max-md:hidden" />
                    <SparklesIcon aria-hidden className="size-4 shrink-0 text-primary" />
                    <Avatar kind="act" name={r.name} src={r.photoSrc} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-body font-title">{r.name}</span>
                      <span className="truncate text-caption text-muted-foreground">
                        {fill(t.lineup.recommendedBy, { by: r.by })} · {r.meta}
                      </span>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setRecommendations((all) => all.filter((x) => x.id !== r.id));
                        onRecommendation?.(r.id, false);
                      }}
                    >
                      {t.lineup.dismiss}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setRecommendations((all) => all.filter((x) => x.id !== r.id));
                        onRecommendation?.(r.id, true);
                      }}
                    >
                      {t.lineup.offer}
                    </Button>
                  </li>
                ))
              : null}
          </ol>
          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>
          {onSetTimes && settingTimes ? <SetTimesDialog copy={t} acts={acts} slots={gig.slots} usual={gig.usualGaps} onOpenChange={setSettingTimes} onSave={onSetTimes} setLength={timesLook ? gig.setLengthMinutes : undefined} editHref={gig.hrefs.edit} suggest={proposed.suggestTimes || undefined} doors={gig.schedule.doors} headlinerLength={proposed.perActLength ? (openSlots.length === 0 && acts.length > 1 ? (gig.headlinerLengthMinutes ?? gig.setLengthMinutes) : gig.setLengthMinutes) : undefined} onRemember={proposed.rememberTimes ? (onRememberTimes ?? (() => {})) : undefined} /> : null}
        </section>

        <section aria-labelledby="gig-schedule" className="flex flex-col gap-md">
          <SectionHeading id="gig-schedule">{t.schedule.title}</SectionHeading>
          <ol className="grid grid-cols-2 gap-md sm:grid-cols-5">
            {(
              [
                ["loadIn", gig.schedule.loadIn],
                ["soundchecks", gig.schedule.soundchecks],
                ["doors", gig.schedule.doors],
                ["firstSet", gig.schedule.firstSet],
                ["curfew", gig.schedule.curfew],
              ] as const
            )
              .filter(([, time]) => time)
              .map(([key, time]) => (
                <li key={key} className="flex flex-col gap-1">
                  <span aria-hidden className={cn("mb-2 h-1 rounded-full", key === "doors" ? "bg-primary" : "bg-secondary")} />
                  <span className="text-title-sm font-title tabular-nums">{time}</span>
                  <span className="text-label text-muted-foreground">{t.schedule[key]}</span>
                </li>
              ))}
          </ol>
        </section>
      </div>

      <div className="flex flex-col gap-md">
        {proposed.communication === "section" ? (
          <CommunicationPanel copy={t} lang={lang} acts={acts} poster={gig.poster} onPosterChange={onPosterChange} onRequestKit={onRequestKit} onDownloadKit={onDownloadKit} />
        ) : null}
        <section aria-labelledby="gig-checklist" className="flex flex-col rounded-card border bg-card">
          <div className="flex flex-col gap-0.5 border-b p-inset-md">
            <h2 id="gig-checklist" className="text-title-sm font-title">
              {t.checklist.title}
            </h2>
            <p className="text-caption text-muted-foreground">{plural(t.checklist.intro, gig.daysUntil)}</p>
          </div>
          <ul className="flex flex-col divide-y">
            {checklist.map((item) => {
              const body = (
                <>
                  <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", item.done ? "bg-primary text-primary-foreground" : "border border-muted-foreground")}>
                    {item.done ? <CheckIcon className="size-3" /> : null}
                  </span>
                  <span className={cn("flex-1 text-label", item.done && "text-muted-foreground line-through")}>
                    {item.label}
                    {item.done ? <span className="sr-only"> ({t.checklist.done})</span> : null}
                  </span>
                  {item.aside && !item.done ? (
                    <span className={cn("text-caption", item.warn ? "rounded-sm bg-status-availability-open/16 px-1.5 py-0.5 font-title text-status-availability-open" : "text-muted-foreground")}>{item.aside}</span>
                  ) : null}
                  {item.href && !item.done ? <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" /> : null}
                </>
              );
              if ("poster" in item && proposed.posterZone) {
                // Round 2: the empty state is a dashed drop zone (PhotoGrid's Add tile), under the row or in its own card.
                return (
                  <li key={item.label} className="flex flex-col">
                    <div className="flex items-center gap-sm px-inset-md py-3">
                      <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", poster ? "bg-primary text-primary-foreground" : "border border-muted-foreground")}>
                        {poster ? <CheckIcon className="size-3" /> : null}
                      </span>
                      <span className="flex-1 text-label">{item.label}</span>
                      {proposed.posterZone === "card" && !poster ? <span className="text-caption text-muted-foreground">{t.checklist.optional}</span> : null}
                    </div>
                    {proposed.posterZone === "row" ? (
                      <div className="px-inset-md pb-3">
                        <PosterZone copy={t} poster={poster} onPick={pickPoster} />
                      </div>
                    ) : null}
                    {posterError ? (
                      <p role="alert" className="px-inset-md pb-3 text-caption text-error">
                        {posterError}
                      </p>
                    ) : null}
                  </li>
                );
              }
              if ("poster" in item && proposed.poster) {
                // Proposed: the row says what it is, the button is what you click (Add, then Replace).
                return (
                  <li key={item.label} className="flex flex-col">
                    <div className="flex items-center gap-sm px-inset-md py-3">
                      <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", poster ? "bg-primary text-primary-foreground" : "border border-muted-foreground")}>
                        {poster ? <CheckIcon className="size-3" /> : null}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-label">{item.label}</span>
                        {poster ? <span className="truncate text-caption text-muted-foreground">{poster.name}</span> : null}
                      </span>
                      <Button asChild variant="outline" size="sm" className="shrink-0 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
                        <label>
                          <UploadIcon aria-hidden />
                          {poster ? t.checklist.posterReplace : t.checklist.posterAdd}
                          <span className="sr-only">: {item.label}</span>
                          <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => pickPoster(e.target.files?.[0])} />
                        </label>
                      </Button>
                    </div>
                    {posterError ? (
                      <p role="alert" className="px-inset-md pb-3 text-caption text-error">
                        {posterError}
                      </p>
                    ) : null}
                  </li>
                );
              }
              if ("poster" in item) {
                // A file picker: the same poster goes to every act on the bill.
                return (
                  <li key={item.label}>
                    <label className="flex cursor-pointer items-center gap-sm px-inset-md py-3 hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 has-[:focus-visible]:ring-inset">
                      {body}
                      {poster ? <span className="truncate text-caption text-muted-foreground">{fill(t.checklist.posterAdded, { name: poster.name })}</span> : null}
                      <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        className="sr-only"
                        onChange={(e) => pickPoster(e.target.files?.[0])}
                      />
                    </label>
                    {posterError ? (
                      <p role="alert" className="px-inset-md pb-3 text-caption text-error">
                        {posterError}
                      </p>
                    ) : null}
                  </li>
                );
              }
              return (
                <li key={item.label}>
                  {item.href && !item.done ? (
                    <Link href={item.href} className="flex items-center gap-sm px-inset-md py-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset">
                      {body}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-sm px-inset-md py-3">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {proposed.kitLayout === "checklist" && acts.some((a) => a.kit) ? (
          <section aria-labelledby="gig-kits" className="flex flex-col rounded-card border bg-card">
            <div className="flex items-baseline justify-between gap-sm border-b p-inset-md">
              <h2 id="gig-kits" className="text-title-sm font-title">
                {t.checklist.kits}
              </h2>
              <span className="text-caption text-muted-foreground">{fill(t.checklist.kitsCount, { in: kitsIn, total: acts.filter((a) => a.kit).length })}</span>
            </div>
            <ul className="flex flex-col divide-y">
              {acts
                .filter((a) => a.kit)
                .map((act) => {
                  const missing = missingFromKit(act.kit!);
                  return (
                    <li key={act.id} className="flex items-center gap-sm px-inset-md py-3">
                      <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", missing.length ? "bg-warning/16 text-warning" : "bg-success/16 text-success")}>
                        {missing.length ? <CircleAlertIcon className="size-3.5" /> : <CheckIcon className="size-3.5" />}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-label font-title">{act.name}</span>
                        <span className={cn("truncate text-caption", missing.length ? "text-warning" : "text-muted-foreground")}>
                          {missing.length ? fill(t.kit.statusMissing, { items: listFormat.format(missing.map((m) => t.kit.items[m])) }) : t.kit.statusComplete}
                        </span>
                      </span>
                      {missing.length ? (
                        <Button variant="outline" size="sm" className="shrink-0" onClick={() => onRequestKit?.(act.id, fill(t.kit.requestMessage, { items: listFormat.format(missing.map((m) => t.kit.items[m])) }))}>
                          <BellIcon aria-hidden />
                          {t.checklist.kitAsk}
                          <span className="sr-only"> {act.name}</span>
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" className="shrink-0" onClick={() => onDownloadKit?.(act.id)}>
                          <DownloadIcon aria-hidden />
                          {t.checklist.kitDownload}
                          <span className="sr-only"> {act.name}</span>
                        </Button>
                      )}
                    </li>
                  );
                })}
            </ul>
          </section>
        ) : null}

        {proposed.posterZone === "card" ? (
          <section aria-labelledby="gig-poster" className="flex flex-col gap-sm rounded-card border bg-card p-inset-md">
            <h2 id="gig-poster" className="text-title-sm font-title">
              {t.checklist.poster}
            </h2>
            <PosterZone copy={t} poster={poster} onPick={pickPoster} />
          </section>
        ) : null}

        <section aria-labelledby="gig-acts-see" className="flex flex-col gap-sm rounded-card border bg-card p-inset-md">
          <div className="flex items-center justify-between">
            <h2 id="gig-acts-see" className="text-title-sm font-title">
              {t.actsSee.title}
            </h2>
            <Link href={gig.hrefs.edit} className="text-label font-title text-primary hover:underline">
              {t.actsSee.edit}
              <span className="sr-only">: {t.actsSee.title}</span>
            </Link>
          </div>
          <ul className="flex flex-col gap-2.5 text-label">
            <Fact icon={MapPinIcon}>{gig.actsSee.address}</Fact>
            <Fact icon={Building2Icon} muted={!gig.actsSee.loadInNotes}>
              {gig.actsSee.loadInNotes ?? t.actsSee.noLoadIn}
            </Fact>
            <Fact icon={SpeakerIcon}>{gig.actsSee.backline}</Fact>
            <Fact icon={EuroIcon}>{gig.actsSee.payTiming ? fill(t.actsSee.paid, { pay: gig.actsSee.pay, timing: t.actsSee.timing[gig.actsSee.payTiming] }) : gig.actsSee.pay}</Fact>
            <Fact icon={ImageIcon} muted={!poster}>
              {poster ? t.actsSee.poster : t.actsSee.noPoster}
            </Fact>
            <Fact icon={PhoneIcon} muted={!gig.actsSee.contact}>
              {gig.actsSee.contact ? fill(gig.actsSee.contact.role ? t.actsSee.contact : t.actsSee.contactNoRole, { name: gig.actsSee.contact.name, role: gig.actsSee.contact.role ?? "" }) : t.actsSee.noContact}
            </Fact>
          </ul>
        </section>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, muted, children }: { icon: typeof MapPinIcon; muted?: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-start gap-sm", muted && "text-muted-foreground")}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      {children}
    </li>
  );
}

function DropOutNotice({ copy: t, gig, onConfirm, onGoWithFewer }: { copy: VenueGigCopy; gig: VenueGigData; onConfirm?: () => void; onGoWithFewer?: () => void }) {
  const d = gig.dropOut!;
  return (
    <section aria-labelledby="gig-drop-out" className="flex flex-col gap-md rounded-card border border-status-availability-open/60 bg-status-availability-open/6 p-inset-md">
      <div className="flex items-start justify-between gap-md">
        <div className="flex flex-col gap-1">
          <h2 id="gig-drop-out" className="text-title-sm font-title">
            {fill(t.dropOut.title, { name: d.name })}
          </h2>
          <p className="text-body text-muted-foreground">
            {d.slot.start ? fill(t.dropOut.line, { slot: `${d.slot.start} – ${d.slot.end}`, call: gig.title }) : fill(t.dropOut.lineNoTime, { call: gig.title })}
          </p>
        </div>
        <span className="shrink-0 text-caption text-muted-foreground">{d.ago}</span>
      </div>
      <figure className="flex flex-col gap-1 rounded-card bg-card p-inset-md">
        <figcaption className="text-caption text-muted-foreground">{t.dropOut.reasons[d.reason]}</figcaption>
        <blockquote className="text-body">“{d.message}”</blockquote>
      </figure>
      {d.suggestion ? (
        <div className="flex flex-wrap items-center justify-between gap-md rounded-card border p-inset-md">
          <div className="flex flex-col gap-0.5">
            <p className="text-body font-title">{fill(t.dropOut.suggestion, { name: d.suggestion.name })}</p>
            <p className="text-caption text-muted-foreground">{d.suggestion.meta}</p>
          </div>
          <Button onClick={onConfirm}>{fill(t.dropOut.confirm, { name: d.suggestion.name })}</Button>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-sm">
        {d.otherApplicants > 0 ? (
          <Button asChild variant="outline">
            <Link href={gig.hrefs.applicants}>{plural(t.dropOut.others, d.otherApplicants)}</Link>
          </Button>
        ) : null}
        {gig.slots.length > 1 ? (
          // Lower acts wanted by one: the dropped act's slot goes away.
          <Button variant="outline" onClick={onGoWithFewer}>
            {plural(t.dropOut.goWith, gig.slots.length - 1)}
          </Button>
        ) : null}
        <Link href={d.replyHref} className="ml-auto text-label underline underline-offset-4 hover:text-primary">
          {fill(t.dropOut.reply, { name: d.name })}
        </Link>
      </div>
    </section>
  );
}

// Set and soundcheck times for every act on the bill, in running order (one dialog for the whole
// night: venues set them together, often from the sound engineer's plan).
function SetTimesDialog({
  copy: t,
  acts,
  slots,
  onOpenChange,
  onSave,
  setLength,
  editHref,
  suggest,
  doors,
  onRemember,
  headlinerLength,
  usual,
}: {
  copy: VenueGigCopy;
  acts: GigAct[];
  slots: GigSlot[];
  /** The venue's usual changeover and soundcheck lengths, for the suggestion. */
  usual?: { changeover?: number; soundcheck?: number };
  onOpenChange: (open: boolean) => void;
  onSave: (times: { id: string; setTime: string; soundcheck: string }[]) => Promise<boolean>;
  /** Minutes per set, said under the intro with a link to change it (Edit the Call). */
  setLength?: number;
  editHref?: string;
  /** Round 2026-12-15-2: suggested times from doors, set length and a 15-minute changeover. */
  suggest?: "button" | "prefill";
  doors?: string;
  /** Shown: a box to keep these times as the venue's usual ones, called after a save when ticked. */
  onRemember?: () => void;
  /** Given: each act has its own length field, the last act (headliner) starting from this one. */
  headlinerLength?: number;
}) {
  const perAct = headlinerLength !== undefined;
  const [lengths, setLengths] = useState(() => acts.map((act, i) => String(act.setLength ?? (perAct && i === acts.length - 1 ? headlinerLength : (setLength ?? "")))));
  const [remember, setRemember] = useState(true);
  const empty = !slots.some((s) => s.start) && !acts.some((a) => a.soundcheck);
  // Once times are suggested, a changed length moves the acts after it (the soundchecks stay).
  function changeLength(index: number, value: string) {
    const next = lengths.map((v, j) => (j === index ? value : v));
    setLengths(next);
    if (suggested && doors && setLength) {
      const flowed = suggestTimes(acts.length, doors, setLength, next.map((v) => Number(v) || setLength), usual).sets;
      setTimes((all) => all.map((row, i) => (i > index ? { ...row, setTime: flowed[i] } : row)));
    }
  }
  const suggestion = doors && setLength ? suggestTimes(acts.length, doors, setLength, perAct ? lengths.map((v) => Number(v) || setLength) : undefined, usual) : null;
  const gap = usual?.changeover ?? DEFAULT_CHANGEOVER;
  const [times, setTimes] = useState(() =>
    acts.map((act, i) =>
      suggest === "prefill" && empty && suggestion
        ? { id: act.id, setTime: suggestion.sets[i], soundcheck: suggestion.soundchecks[i] }
        : { id: act.id, setTime: slots[i]?.start ?? "", soundcheck: act.soundcheck ?? "" },
    ),
  );
  const [suggested, setSuggested] = useState(suggest === "prefill" && empty && !!suggestion);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const change = (i: number, key: "setTime" | "soundcheck", value: string) => setTimes((all) => all.map((row, j) => (j === i ? { ...row, [key]: value } : row)));

  async function save() {
    setSaving(true);
    setFailed(false);
    const ok = await onSave(perAct ? times.map((row, i) => ({ ...row, setLength: Number(lengths[i]) || undefined })) : times).catch(() => false);
    setSaving(false);
    if (ok && onRemember && remember) onRemember();
    if (ok) onOpenChange(false);
    else setFailed(true);
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-md overflow-y-auto sm:max-w-lg">
        <DialogTitle>{t.times.title}</DialogTitle>
        <DialogDescription>{t.times.intro}</DialogDescription>
        {setLength ? (
          <p className="flex flex-wrap items-center gap-x-sm text-label">
            <span>{fill(t.times.setLength, { n: setLength })}</span>
            {editHref ? (
              <Link href={editHref} className="font-title text-primary hover:underline">
                {t.times.setLengthEdit}
              </Link>
            ) : null}
          </p>
        ) : null}
        {suggest === "button" && suggestion && !suggested ? (
          <Button
            variant="outline"
            className="w-fit"
            onClick={() => {
              setTimes((all) => all.map((row, i) => ({ ...row, setTime: suggestion.sets[i], soundcheck: suggestion.soundchecks[i] })));
              setSuggested(true);
            }}
          >
            <SparklesIcon aria-hidden />
            {t.times.suggest}
          </Button>
        ) : null}
        {suggested && doors && setLength ? (
          <p className="flex gap-sm rounded-sm bg-primary/10 p-3 text-label">
            <SparklesIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            {perAct && headlinerLength && headlinerLength !== setLength ? fill(t.times.suggestedRoles, { doors, n: setLength, headliner: headlinerLength, gap }) : fill(t.times.suggested, { doors, n: setLength, gap })}
          </p>
        ) : null}
        <ol className="flex flex-col gap-md">
          {acts.map((act, i) => (
            <li key={act.id} className="flex flex-col gap-sm rounded-card border p-3">
              <span className="flex items-center gap-sm text-body font-title">
                <span className="w-5 text-center tabular-nums">{i + 1}</span>
                <Avatar kind="act" size="xs" name={act.name} src={act.photoSrc} />
                <span className="truncate">{act.name}</span>
              </span>
              <div className={cn("grid gap-sm", perAct ? "grid-cols-3" : "grid-cols-2")}>
                <Field label={fill(t.times.set, { n: i + 1 })} htmlFor={`set-${act.id}`}>
                  <Input id={`set-${act.id}`} type="time" className="px-3" value={times[i].setTime} onChange={(e) => change(i, "setTime", e.target.value)} />
                </Field>
                {perAct ? (
                  <Field label={t.times.length} htmlFor={`length-${act.id}`}>
                    <Input id={`length-${act.id}`} inputMode="numeric" maxLength={3} className="px-3" value={lengths[i]} onChange={(e) => changeLength(i, e.target.value.replace(/\D/g, ""))} />
                  </Field>
                ) : null}
                <Field label={t.times.soundcheck} htmlFor={`soundcheck-${act.id}`}>
                  <Input id={`soundcheck-${act.id}`} type="time" className="px-3" value={times[i].soundcheck} onChange={(e) => change(i, "soundcheck", e.target.value)} />
                </Field>
              </div>
            </li>
          ))}
        </ol>
        {failed ? (
          <p role="alert" className="text-caption text-error">
            {t.times.failed}
          </p>
        ) : null}
        {onRemember ? (
          <div className="flex items-start gap-sm rounded-sm bg-secondary p-3">
            <Checkbox id="remember-times" checked={remember} onCheckedChange={(v) => setRemember(v === true)} className="mt-0.5" aria-describedby="remember-times-hint" />
            <label htmlFor="remember-times" className="flex flex-col gap-0.5">
              <span className="text-label font-title">{t.times.remember}</span>
              <span id="remember-times-hint" className="text-caption text-muted-foreground">
                {t.times.rememberHint}
              </span>
            </label>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t.times.cancel}
          </Button>
          <Button onClick={save} disabled={saving}>
            {t.times.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// The kit's state under the act's name (review round 2026-12-15-1): complete, or what's missing.
function KitStatus({ copy: t, kit, list }: { copy: VenueGigCopy["kit"]; kit: ActKit; list: (items: string[]) => string }) {
  const missing = missingFromKit(kit);
  return missing.length ? (
    <span className="flex items-center gap-1 text-caption text-warning">
      <CircleAlertIcon aria-hidden className="size-3.5 shrink-0" />
      <span className="truncate">{fill(t.statusMissing, { items: list(missing.map((m) => t.items[m])) })}</span>
    </span>
  ) : (
    <span className="flex items-center gap-1 text-caption text-muted-foreground">
      <CheckIcon aria-hidden className="size-3.5 shrink-0 text-success" />
      {t.statusComplete}
    </span>
  );
}

const DEFAULT_CHANGEOVER = 15;
const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const toTime = (minutes: number) => `${String(Math.floor(((minutes % 1440) + 1440) % 1440 / 60)).padStart(2, "0")}:${String((((minutes % 60) + 60) % 60)).padStart(2, "0")}`;

/** Usual timings (round 2026-12-15-2): first set 30 min after doors, a changeover between sets, and
 *  soundchecks in reverse order (headliner first) ending 15 min before doors. The changeover and
 *  soundcheck lengths are the venue's usual ones when it kept them (15 Dec 2026), else 15 min and
 *  30 min a soundcheck (20 from four acts). A longer headliner set only moves the end of the evening. */
export function suggestTimes(count: number, doors: string, setLength: number, lengths?: number[], usual?: { changeover?: number; soundcheck?: number }) {
  const open = toMinutes(doors);
  const CHANGEOVER = usual?.changeover ?? DEFAULT_CHANGEOVER;
  const check = usual?.soundcheck ?? (count >= 4 ? 20 : 30);
  const firstCheck = open - 15 - count * check;
  return {
    // Each set starts after the ones before it and a changeover; with no lengths given, all are setLength.
    sets: Array.from({ length: count }, (_, i) => toTime(open + 30 + Array.from({ length: i }, (_, j) => (lengths?.[j] ?? setLength) + CHANGEOVER).reduce((a, b) => a + b, 0))),
    soundchecks: Array.from({ length: count }, (_, i) => toTime(firstCheck + (count - 1 - i) * check)),
  };
}

// The poster's empty state (round 2026-12-15-2; benchmark: Airtasker's upload area, PhotoGrid's Add
// tile): a dashed zone to click or drop on; once there, the file with Replace.
function PosterZone({ copy: t, poster, onPick }: { copy: VenueGigCopy; poster?: { name: string; src?: string }; onPick: (file: File | undefined) => void }) {
  const [over, setOver] = useState(false);
  if (poster)
    return (
      <div className="flex items-center gap-sm">
        {poster.src && !poster.name.endsWith(".pdf") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster.src} alt="" className="h-16 w-12 shrink-0 rounded-sm object-cover" />
        ) : null}
        <span className="min-w-0 flex-1 truncate text-label">{poster.name}</span>
        <Button asChild variant="outline" size="sm" className="shrink-0 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
          <label>
            {t.checklist.posterReplace}
            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => onPick(e.target.files?.[0])} />
          </label>
        </Button>
      </div>
    );
  return (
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
        onPick(e.dataTransfer.files?.[0]);
      }}
      className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-card border border-dashed px-md py-lg text-center transition hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 data-[over=true]:border-primary data-[over=true]:bg-primary/5"
    >
      <UploadIcon aria-hidden className="mb-1 size-5 text-muted-foreground" />
      <span className="text-label font-title text-primary">{t.checklist.posterEmpty}</span>
      <span className="text-caption text-muted-foreground">{t.checklist.posterHint}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => onPick(e.target.files?.[0])} />
    </label>
  );
}

/** « Communication » (round 2026-12-15-3, decided: its own tab): what announcing the concert needs,
 *  the poster and each act's press kit, apart from the night's to-dos, as it's needed weeks
 *  earlier. As a tab it's plain sections ("bare"); on the Aperçu (the option not chosen) a card.
 *  The venue may switch to one poster per act (Mía, 15 Dec 2026). Each row says what's there or
 *  missing, with its one action. */
export function CommunicationPanel({
  copy: t,
  lang = "en",
  acts,
  poster: initialPoster,
  posterAddedBy,
  bare = false,
  perAct: initialPerAct = false,
  onPerActChange,
  venueOnly: initialVenueOnly = false,
  onVenueOnlyChange,
  onPosterChange,
  onActPosterChange,
  onPosterRemove,
  onActPosterRemove,
  onRequestKit,
  onDownloadKit,
}: {
  copy: VenueGigCopy;
  lang?: Locale;
  acts: GigAct[];
  poster?: { name: string; src?: string };
  /** The act on the bill who added the night's poster. */
  posterAddedBy?: string;
  bare?: boolean;
  /** One poster per act; switchable when onPerActChange is given. */
  perAct?: boolean;
  onPerActChange?: (on: boolean) => void;
  /** Only the venue adds posters (off by default: the acts on the bill can too). */
  venueOnly?: boolean;
  onVenueOnlyChange?: (on: boolean) => void;
  onPosterChange?: (file: File) => void;
  onActPosterChange?: (actId: string, file: File) => void;
  /** Remove the night's poster, or one act's, without replacing it (15 Dec 2026). */
  onPosterRemove?: () => void;
  onActPosterRemove?: (actId: string) => void;
  onRequestKit?: (actId: string, message: string) => void;
  onDownloadKit?: (actId: string) => void;
}) {
  const [poster, setPoster] = useState(initialPoster);
  const [perAct, setPerAct] = useState(initialPerAct);
  const [venueOnly, setVenueOnly] = useState(initialVenueOnly);
  const [actPosters, setActPosters] = useState<Record<string, { name: string; src?: string } | undefined>>(() => Object.fromEntries(acts.map((a) => [a.id, a.poster])));
  const [error, setError] = useState<string>();
  const listFormat = new Intl.ListFormat(lang, { type: "conjunction" });
  const withKit = acts.filter((a) => a.kit);
  function pick(file: File | undefined, actId?: string) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type) || file.size > 10 * 1024 * 1024) return setError(t.checklist.posterBadType);
    setError(undefined);
    const added = { name: file.name, src: URL.createObjectURL(file) };
    if (actId) {
      setActPosters((all) => ({ ...all, [actId]: added }));
      onActPosterChange?.(actId, file);
    } else {
      setPoster(added);
      onPosterChange?.(file);
    }
  }
  const status = (ok: boolean) => (
    <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", ok ? "bg-success/16 text-success" : "bg-muted text-muted-foreground")}>
      {ok ? <CheckIcon className="size-3.5" /> : <CircleAlertIcon className="size-3.5" />}
    </span>
  );
  const fileButton = (has: boolean, label: string, onFile: (file: File | undefined) => void) => (
    <Button asChild variant={has ? "outline" : "default"} size="sm" className="shrink-0 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
      <label>
        {has ? t.checklist.posterReplace : t.checklist.posterEmpty}
        <span className="sr-only"> · {label}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
    </Button>
  );
  const removeButton = (label: string, onRemove: () => void) => (
    <Button variant="ghost" size="sm" className="shrink-0" onClick={onRemove}>
      {t.communication.remove}
      <span className="sr-only"> · {label}</span>
    </Button>
  );
  const row = "flex items-center gap-sm px-inset-md py-3";

  const posterRows = perAct ? (
    acts.map((act) => {
      const own = actPosters[act.id];
      return (
        <li key={act.id} className={row}>
          {status(!!own)}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-label font-title">{act.name}</span>
            <span className="truncate text-caption text-muted-foreground">{own ? fill(t.communication.actPosterAdded, { name: own.name, act: act.name }) : t.communication.actPosterNone}</span>
          </span>
          {own && onActPosterRemove
            ? removeButton(fill(t.communication.actPoster, { name: act.name }), () => {
                setActPosters((all) => ({ ...all, [act.id]: undefined }));
                onActPosterRemove(act.id);
              })
            : null}
          {fileButton(!!own, fill(t.communication.actPoster, { name: act.name }), (file) => pick(file, act.id))}
        </li>
      );
    })
  ) : (
    <li className={row}>
      {status(!!poster)}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label font-title">{t.checklist.poster}</span>
        <span className="truncate text-caption text-muted-foreground">
          {poster ? (posterAddedBy ? fill(t.communication.addedBy, { name: poster.name, act: posterAddedBy }) : fill(t.checklist.posterAdded, { name: poster.name })) : t.checklist.posterHint}
        </span>
      </span>
      {poster && onPosterRemove
        ? removeButton(t.checklist.poster, () => {
            setPoster(undefined);
            onPosterRemove();
          })
        : null}
      {fileButton(!!poster, t.checklist.poster, (file) => pick(file))}
    </li>
  );
  const perActRow = onPerActChange ? (
    <SettingsRow
      title={t.communication.perAct}
      note={t.communication.perActNote}
      switch={{
        checked: perAct,
        onCheckedChange: (on) => {
          setPerAct(on);
          onPerActChange(on);
        },
      }}
    />
  ) : null;
  const venueOnlyRow = onVenueOnlyChange ? (
    <SettingsRow
      title={t.communication.venueOnly}
      note={t.communication.venueOnlyNote}
      switch={{
        checked: venueOnly,
        onCheckedChange: (on) => {
          setVenueOnly(on);
          onVenueOnlyChange(on);
        },
      }}
    />
  ) : null;
  const errorLine = error ? (
    <p role="alert" className="px-inset-md pb-3 text-caption text-destructive">
      {error}
    </p>
  ) : null;
  const kitRows = withKit.map((act) => {
    const missing = missingFromKit(act.kit!);
    const items = listFormat.format(missing.map((m) => t.kit.items[m]));
    return (
      <li key={act.id} className={row}>
        {status(!missing.length)}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label font-title">{act.name}</span>
          <span className="truncate text-caption text-muted-foreground">{missing.length ? fill(t.kit.statusMissing, { items }) : t.kit.statusComplete}</span>
        </span>
        {missing.length ? (
          <Button variant="outline" size="sm" className="shrink-0" onClick={() => onRequestKit?.(act.id, fill(t.kit.requestMessage, { items }))}>
            <BellIcon aria-hidden />
            {t.checklist.kitAsk}
            <span className="sr-only"> {act.name}</span>
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="shrink-0" onClick={() => onDownloadKit?.(act.id)}>
            <DownloadIcon aria-hidden />
            {t.checklist.kitDownload}
            <span className="sr-only"> {act.name}</span>
          </Button>
        )}
      </li>
    );
  });

  if (bare)
    return (
      <div className="flex flex-col gap-xl">
        <p className="text-body text-muted-foreground">{t.communication.intro}</p>
        <section aria-labelledby="comm-posters" className="flex flex-col gap-sm">
          <SectionHeading id="comm-posters">{perAct ? t.communication.posters : t.communication.poster}</SectionHeading>
          <ListCard>
            {perActRow}
            {venueOnlyRow}
            {posterRows}
          </ListCard>
          {errorLine}
        </section>
        {withKit.length ? (
          <section aria-labelledby="comm-kits" className="flex flex-col gap-sm">
            <SectionHeading id="comm-kits">{t.communication.kits}</SectionHeading>
            <ListCard>{kitRows}</ListCard>
          </section>
        ) : null}
      </div>
    );

  return (
    <section aria-labelledby="gig-communication" className="flex flex-col rounded-card border bg-card">
      <div className="flex flex-col gap-0.5 border-b p-inset-md">
        <h2 id="gig-communication" className="text-title-sm font-title">
          {t.communication.title}
        </h2>
        <p className="text-caption text-muted-foreground">{t.communication.intro}</p>
      </div>
      <ul className="flex flex-col divide-y border-b">
        {perActRow}
        {venueOnlyRow}
        {posterRows}
      </ul>
      {errorLine}
      {withKit.length ? (
        <>
          <p className="px-inset-md pt-3 pb-1 text-caption font-title text-muted-foreground">{t.communication.kits}</p>
          <ul className="flex flex-col divide-y">{kitRows}</ul>
        </>
      ) : null}
    </section>
  );
}
