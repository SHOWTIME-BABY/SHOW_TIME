"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Notice } from "@/components/showtime/notice";
import Link from "next/link";
import { ArrowDownUpIcon, ChevronLeftIcon, ChevronRightIcon, MessageCircleIcon, PencilIcon, SearchIcon, Undo2Icon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ApplicantsCopy } from "@/i18n/app/applicants";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { EmptyState } from "@/components/showtime/empty-state";
import { PillTab, PillTabsList } from "@/components/showtime/pill-tabs";
import { CallPageHeader } from "@/components/venue-app/call-page-header";
import { Tabs as TabsPrimitive } from "radix-ui";
import { ApplicantRow } from "@/components/showtime/applicant-row";
import { LineupSlots } from "@/components/showtime/lineup-slots";
import type { AvailabilityStatus } from "@/components/showtime/status-badge";
import { ApplicantDetail } from "./applicant-detail";
import { ConfirmActDialog } from "./confirm-act-dialog";
import { fitWithCall } from "./fit";
import { audienceCopy } from "@/i18n/app/audience";
import type { ReviewApplication, ReviewCall, ReviewStatus } from "./types";

export type Decision = "not_selected" | "shortlist" | "confirm" | "undo";

type ReviewApplicantsProps = {
  copy: ApplicantsCopy;
  lang: Locale;
  call: ReviewCall;
  applications: ReviewApplication[];
  /** ISO "now", from the server, so "2 h" reads the same on both sides. */
  now: string;
  hrefs: { overview: string; messages: string; edit: string; /** The « Communication » tab, when the Call has one. */ communication?: string };
  /** Unread messages on this Call, for the Messages tab. */
  unreadMessages?: number;
  /** Called after each decision, with the application's new state (saving comes with sign-in). */
  onDecision?: (decision: Decision, application: ReviewApplication) => void;
  /** Called when the venue raises the acts wanted to confirm one more act than planned. */
  onRaiseActs?: (desiredArtistCount: number) => void;
  /** Recommended acts (not applied) pinned at the top of « En attente » (round 2026-12-15-3, decided:
   *  "pinned", the default), or in their own first stage. false: shown like any application. */
  recommendations?: "pinned" | "stage" | false;
  /** The icon on recommended acts' rows (ApplicantRow; round 2026-12-15-4). */
  recommendedIcon?: React.ComponentProps<typeof ApplicantRow>["recommendedIcon"];
  /** Offers the slot to a recommended act (true) or dismisses the recommendation. */
  onRecommendation?: (application: ReviewApplication, offer: boolean) => void;
};

type Stage = ReviewStatus | "recommended";

const stages: ReviewStatus[] = ["pending", "retained", "accepted", "declined"];

// A Call's Applicants tab (Wonder: Venue Desktop Applicant Review). Benchmark: stage tabs with
// counts (Employment Hero), one applicant at a time with "3 of 4" and keyboard shortcuts
// (Wellfound), media first (Deputy), Undo instead of a confirmation (Pin). Shortlisting commits
// to nothing; Confirm offers the slot, and the act is confirmed once the artist says yes too.
/** How long a confirm that puts an act on the bill waits before it's sent (Undo works meanwhile). */
export const CONFIRM_HOLD_MS = 5000;

export function ReviewApplicants({ copy: t, lang, now, hrefs, unreadMessages, onDecision, onRaiseActs, recommendations = "pinned", onRecommendation, recommendedIcon, ...props }: ReviewApplicantsProps) {
  const [desired, setDesired] = useState(props.call.desiredArtistCount);
  const call: ReviewCall = { ...props.call, desiredArtistCount: desired };
  const [confirming, setConfirming] = useState(false);
  const [applications, setApplications] = useState(props.applications);
  const [stage, setStage] = useState<Stage>(() => (recommendations === "stage" && props.applications.some((a) => a.recommendationOnly) ? "recommended" : "pending"));
  const [query, setQuery] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Applications opened in this visit lose their "new" dot (saving it comes with sign-in).
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [undo, setUndo] = useState<{ before: ReviewApplication; text: string } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Every confirm is held for a few seconds before it's sent, so Undo can take it back before the act
  // is told (decision 14 Dec 2026, review round 2026-12-12-1). All of them, not only the ones that
  // fill a slot: this screen may not know yet that the act already confirmed its side (Mía, 15 Dec
  // 2026: « Annuler » answered "the act already replied").
  const held = useRef<{ decision: Exclude<Decision, "undo">; application: ReviewApplication } | null>(null);
  const onDecisionRef = useRef(onDecision);
  useEffect(() => {
    onDecisionRef.current = onDecision;
  });
  const sendHeld = useCallback(() => {
    const h = held.current;
    held.current = null;
    if (h) onDecisionRef.current?.(h.decision, h.application);
  }, []);

  const list = useMemo(() => {
    const words = query.trim().toLowerCase();
    const inStage = (a: ReviewApplication) =>
      recommendations === "stage" ? (stage === "recommended" ? !!a.recommendationOnly : a.status === stage && !a.recommendationOnly) : a.status === stage;
    return applications
      .filter((a) => inStage(a) && (!words || a.artist.name.toLowerCase().includes(words)))
      .sort((a, b) => (recommendations === "pinned" ? Number(!!b.recommendationOnly) - Number(!!a.recommendationOnly) : 0) || (newestFirst ? -1 : 1) * a.appliedAt.localeCompare(b.appliedAt));
  }, [applications, stage, query, newestFirst, recommendations]);
  const recommendedCount = applications.filter((a) => a.recommendationOnly).length;
  const current = list.find((a) => a.id === selectedId) ?? list[0];
  const index = current ? list.indexOf(current) : -1;

  const count = (status: ReviewStatus) => applications.filter((a) => a.status === status).length;
  const confirmed = count("accepted");
  const availabilityStatus: AvailabilityStatus = confirmed === 0 ? "open" : confirmed >= call.desiredArtistCount ? "filled" : "partially_filled";
  const isUnseen = (a: ReviewApplication) => !!a.unseen && !seen.has(a.id) && a.id !== current?.id;
  const unseen = applications.filter(isUnseen).length;

  const listFormat = useMemo(() => new Intl.ListFormat(lang, { type: "conjunction" }), [lang]);
  const format = (items: string[]) => listFormat.format(items);

  // A recommendation leaves the list either way: offered (the act gets a proposal) or ignored.
  function recommend(application: ReviewApplication, offer: boolean) {
    setApplications((all) => all.filter((a) => a.id !== application.id));
    onRecommendation?.(application, offer);
  }

  function select(id: string) {
    if (current) setSeen((s) => new Set(s).add(current.id));
    setSelectedId(id);
  }

  function step(by: number) {
    if (!list.length) return;
    select(list[(index + by + list.length) % list.length].id);
  }

  function decide(decision: Exclude<Decision, "undo">) {
    if (!current) return;
    let updated: ReviewApplication = current;
    if (decision === "not_selected") updated = { ...current, status: "declined" };
    if (decision === "shortlist") updated = { ...current, status: "retained" };
    if (decision === "confirm") updated = { ...current, venueConfirmed: true, status: current.artistConfirmed ? "accepted" : current.status };

    // Move on to the next one in this stage before the current one leaves it.
    if (updated.status !== current.status) {
      const after = list[index + 1] ?? list[index - 1];
      setSeen((s) => new Set(s).add(current.id));
      setSelectedId(after ? after.id : null);
    }
    setApplications((all) => all.map((a) => (a.id === current.id ? updated : a)));

    if (undoTimer.current) clearTimeout(undoTimer.current);
    sendHeld(); // A confirm still held goes out before the next decision.
    const text = t.actions.moved.replace("{name}", current.artist.name).replace("{stage}", t.stages[updated.status]);
    setUndo({ before: current, text });
    if (decision === "confirm") {
      // Wait before telling the act, so a mistake can be undone unseen.
      held.current = { decision, application: updated };
      undoTimer.current = setTimeout(() => {
        sendHeld();
        setUndo(null);
      }, CONFIRM_HOLD_MS);
    } else {
      onDecision?.(decision, updated);
      undoTimer.current = setTimeout(() => setUndo(null), 8000);
    }
  }

  function undoLast() {
    if (!undo) return;
    const { before } = undo;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setApplications((all) => all.map((a) => (a.id === before.id ? before : a)));
    setStage(before.status);
    setSelectedId(before.id);
    // A held confirm was never sent: dropping it is the whole undo.
    if (held.current) held.current = null;
    else onDecision?.("undo", before);
    setUndo(null);
  }

  // Closing or reloading the tab during the hold would lose the confirm (nothing can be sent while
  // the page goes away), so the browser asks first (decision 14 Dec 2026). Browsers show their own
  // wording (« Quitter le site ? »); a page can't set the text.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!held.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // Leaving the screen inside the app sends a held confirm rather than losing it.
  useEffect(
    () => () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
      sendHeld();
    },
    [sendHeld],
  );

  // Shortcuts (Wellfound): J / K move, S shortlist, C confirm, X not selected. Never while typing.
  // A recommended act hasn't applied: only « Proposer la place » or « Ignorer », no shortcuts.
  const actions = current && !(current.recommendationOnly && recommendations) ? available(current) : [];
  const keyRef = useRef<(event: KeyboardEvent) => void>(() => {});
  const onKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (event.metaKey || event.ctrlKey || event.altKey || target?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
    const key = event.key.toLowerCase();
    if (key === "j") step(1);
    else if (key === "k") step(-1);
    else if (key === "x" && actions.includes("not_selected")) decide("not_selected");
    else if (key === "s" && actions.includes("shortlist")) decide("shortlist");
    else if (key === "c" && actions.includes("confirm")) setConfirming(true);
    else return;
    event.preventDefault();
  };
  useEffect(() => {
    keyRef.current = onKey;
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => keyRef.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const now_ = new Date(now);
  const members = (a: ReviewApplication) => {
    const people = a.lineup.reduce((sum, row) => sum + row.count, 0);
    return people ? plural(t.detail.members, people) : undefined;
  };
  const rowMeta = (a: ReviewApplication) => [a.artist.genres[0]?.label, members(a)].filter(Boolean).join(" · ");

  return (
    <div className="flex min-h-dvh flex-col">
      <CallPageHeader
        lang={lang}
        title={call.title}
        status={availabilityStatus}
        subtitle={call.subtitle}
        current="applicants"
        copy={t.tabs}
        tabs={{ overview: { href: hrefs.overview }, ...(hrefs.communication ? { communication: { href: hrefs.communication } } : {}), applicants: { href: "#", count: unseen }, messages: { href: hrefs.messages, count: unreadMessages } }}
        actions={
          <>
            <LineupSlots
              total={call.desiredArtistCount}
              confirmed={confirmed}
              shortlisted={count("retained")}
              label={t.header.slots.replace("{confirmed}", String(confirmed)).replace("{total}", String(call.desiredArtistCount))}
            />
            <Button variant="outline" asChild>
              <Link href={hrefs.edit}>
                <PencilIcon aria-hidden />
                {t.header.edit}
              </Link>
            </Button>
          </>
        }
      />

      {/* Stage pills (Wonder: Stage Filter Row), Radix Tabs underneath: arrow keys move between them. */}
      <TabsPrimitive.Root value={stage} onValueChange={(value) => setStage(value as Stage)} className="flex flex-1 flex-col">
        <PillTabsList aria-label={t.stages.label} className="w-full border-b px-inset-lg py-3">
          {recommendations === "stage" ? (
            <PillTab value="recommended" count={recommendedCount}>
              {t.list.recommendedStage}
            </PillTab>
          ) : null}
          {stages.map((s) => (
            <PillTab key={s} value={s} count={s === "accepted" ? `${confirmed}/${call.desiredArtistCount}` : recommendations === "stage" && s === "pending" ? count(s) - recommendedCount : count(s)}>
              {t.stages[s]}
            </PillTab>
          ))}
        </PillTabsList>

        {([...(recommendations === "stage" ? ["recommended" as const] : []), ...stages] as Stage[]).map((s) => (
          <TabsPrimitive.Content key={s} value={s} forceMount className="flex flex-1 flex-col data-[state=inactive]:hidden md:flex-row">
            {s === stage ? (
              <>
                <div className="flex flex-col gap-sm border-b px-inset-md py-5 md:sticky md:top-0 md:max-h-dvh md:w-75 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:pr-4 md:pl-6">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t.list.searchShort}
                        aria-label={t.list.search}
                        className="h-9 pl-8 text-label"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setNewestFirst((v) => !v)}
                      aria-label={t.list.sortLabel.replace("{order}", newestFirst ? t.list.sortNewest : t.list.sortOldest)}
                      className="h-9 text-muted-foreground"
                    >
                      <ArrowDownUpIcon aria-hidden />
                      {newestFirst ? t.list.sortNewest : t.list.sortOldest}
                    </Button>
                  </div>
                  {list.length ? (
                    <ul className="flex flex-col gap-1">
                      {list.map((a, i) => (
                        <li key={a.id}>
                          {recommendations === "pinned" && s === "pending" && list.some((x) => x.recommendationOnly) && (i === 0 || (!a.recommendationOnly && list[i - 1].recommendationOnly)) ? (
                            <p className={cn("px-2 pb-1 text-caption font-title text-muted-foreground", i > 0 && "pt-3")}>{a.recommendationOnly ? t.list.recommendedGroup : t.list.applicationsGroup}</p>
                          ) : null}
                          <ApplicantRow
                            applicant={{
                              name: a.artist.name,
                              photoSrc: a.artist.photos[0],
                              meta: rowMeta(a),
                              ago: ago(a.appliedAt, now_, lang, "short"),
                              unseen: isUnseen(a),
                              recommendedBy: a.recommendedBy ? t.list.recommendedBy.replace("{name}", a.recommendedBy) : undefined,
                            }}
                            selected={a.id === current?.id}
                            unseenLabel={t.list.unseen}
                            onSelect={() => select(a.id)}
                            recommendedIcon={recommendedIcon}
                          />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <EmptyState size="inline" className="px-1">
                      {query.trim() ? t.list.noMatch.replace("{query}", query.trim()) : s === "recommended" ? t.list.emptyRecommended : t.list.empty[s]}
                    </EmptyState>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex-1 p-inset-lg">
                    {current?.recommendationOnly && recommendations ? (
                      <Notice tone="info" className="mb-lg">
                        {t.list.recommendedBanner.replaceAll("{by}", current.recommendedBy ?? "").replaceAll("{name}", current.artist.name)}
                      </Notice>
                    ) : null}
                    {current ? (
                      <ApplicantDetail
                        application={current}
                        copy={t.detail}
                        meta={[current.artist.genres[0]?.label, members(current), t.detail.applied.replace("{ago}", ago(current.appliedAt, now_, lang, "long"))].filter(Boolean).join(" · ")}
                        fit={fitWithCall(current, call, t.fit, format, audienceCopy(lang))}
                        audience={current.artist.usualAudience ? { value: audienceCopy(lang).range[current.artist.usualAudience], label: audienceCopy(lang).usualAudience } : undefined}
                      />
                    ) : null}
                  </div>

                  <div className="sticky bottom-0 flex flex-col">
                    <div aria-live="polite" className="flex justify-center px-inset-md pb-4 empty:hidden">
                      {undo ? (
                        <div className="flex h-11 items-center gap-md rounded-card border bg-secondary pr-2 pl-4 text-label">
                          {undo.text}
                          <Button variant="ghost" size="sm" onClick={undoLast} className="text-primary hover:text-primary">
                            <Undo2Icon aria-hidden />
                            {t.actions.undo}
                          </Button>
                        </div>
                      ) : null}
                    </div>

                    {current ? (
                      <div className="flex flex-wrap items-center justify-between gap-md border-t bg-background px-inset-lg py-4">
                        <div className="flex items-center gap-sm">
                          <Button variant="outline" onClick={() => step(-1)} aria-label={t.actions.previous} className="rounded-full pr-3 pl-2" disabled={list.length < 2}>
                            <ChevronLeftIcon aria-hidden />
                            <Kbd>K</Kbd>
                          </Button>
                          <span className="text-label">{t.actions.position.replace("{i}", String(index + 1)).replace("{n}", String(list.length))}</span>
                          <Button variant="outline" onClick={() => step(1)} aria-label={t.actions.next} className="rounded-full pr-2 pl-3" disabled={list.length < 2}>
                            <Kbd>J</Kbd>
                            <ChevronRightIcon aria-hidden />
                          </Button>
                        </div>

                        {current.recommendationOnly && recommendations ? (
                          <div className="flex flex-wrap items-center gap-sm">
                            <Button variant="outline" size="lg" onClick={() => recommend(current, false)}>
                              {t.list.dismiss}
                            </Button>
                            <Button size="lg" onClick={() => recommend(current, true)}>
                              {t.list.offer}
                            </Button>
                          </div>
                        ) : (
                        <div className="flex flex-wrap items-center gap-sm">
                          <Button variant="ghost" size="lg" asChild>
                            <Link href={`${hrefs.messages}?application=${current.id}`}>
                              <MessageCircleIcon aria-hidden />
                              {t.actions.message}
                            </Link>
                          </Button>
                          {actions.includes("not_selected") ? (
                            <Button variant="outline" size="lg" onClick={() => decide("not_selected")}>
                              {t.actions.notSelected}
                              <Kbd>X</Kbd>
                            </Button>
                          ) : null}
                          {actions.includes("shortlist") ? (
                            <Button size="lg" onClick={() => decide("shortlist")}>
                              {t.actions.shortlist}
                              <Kbd>S</Kbd>
                            </Button>
                          ) : null}
                          {actions.includes("confirm") ? (
                            <Button size="lg" onClick={() => setConfirming(true)}>
                              {t.actions.confirm}
                              <Kbd>C</Kbd>
                            </Button>
                          ) : null}
                          {current.status === "retained" && current.venueConfirmed ? (
                            <p className="max-w-64 text-caption text-muted-foreground">{t.detail.waitingForArtist.replace("{name}", current.artist.name)}</p>
                          ) : null}
                        </div>
                        )}
                        <p className="sr-only">{t.actions.shortcuts}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </>
            ) : null}
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>

      {current && actions.includes("confirm") ? (
        <ConfirmActDialog
          open={confirming}
          onOpenChange={setConfirming}
          application={current}
          call={call}
          copy={t}
          meta={[current.artist.genres[0]?.label, members(current)].filter(Boolean).join(" · ")}
          confirmedActs={applications.filter((a) => a.status === "accepted").map((a) => a.artist.name)}
          others={{ shortlisted: applications.filter((a) => a.status === "retained" && a.id !== current.id).length, pending: count("pending") }}
          equipment={fitWithCall(current, call, t.fit, format).filter((row) => row.kind === "equipment")}
          onConfirm={({ raise }) => {
            if (raise) {
              setDesired(desired + 1);
              onRaiseActs?.(desired + 1);
            }
            setConfirming(false);
            decide("confirm");
          }}
        />
      ) : null}
    </div>
  );
}

// Which decisions an application in this state can take.
function available(a: ReviewApplication): Exclude<Decision, "undo">[] {
  if (a.status === "pending") return ["not_selected", "shortlist"];
  if (a.status === "retained") return a.venueConfirmed ? ["not_selected"] : ["not_selected", "confirm"];
  if (a.status === "declined") return ["shortlist"];
  return [];
}

function ago(iso: string, now: Date, lang: Locale, style: "short" | "long") {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60000));
  const [value, unit]: [number, Intl.RelativeTimeFormatUnit] =
    minutes < 60 ? [minutes, "minute"] : minutes < 60 * 24 ? [Math.round(minutes / 60), "hour"] : [Math.round(minutes / (60 * 24)), "day"];
  if (style === "long") return new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(-value, unit);
  const short = { minute: "min", hour: "h", day: lang === "fr" ? "j" : "d" } as Record<string, string>;
  return `${value} ${short[unit]}`;
}
