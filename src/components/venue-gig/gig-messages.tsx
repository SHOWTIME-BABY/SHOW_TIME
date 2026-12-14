"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, SendIcon, Undo2Icon, UsersIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { VenueGigCopy } from "@/i18n/app/venue-gig";
import { plural } from "@/i18n/app/venue-app";
import type { GroupChatCopy } from "@/i18n/app/group-chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/showtime/avatar";
import { EmptyState } from "@/components/showtime/empty-state";
import { GroupChat, type GroupChatItem, type GroupChatPerson } from "@/components/showtime/group-chat";
import { GroupHeading } from "@/components/showtime/group-heading";
import { StatusBadge, type ApplicationStatus } from "@/components/showtime/status-badge";
import { ThreadRow } from "@/components/showtime/thread-row";
import { CONFIRM_HOLD_MS } from "@/components/applicants/review-applicants";
import { cn } from "@/lib/utils";

export type VenueThreadMessage = { from: "venue" | "artist"; text: string; time: string; seen?: boolean };

export type VenueThread = {
  id: string;
  /** The night's name, in the Messages section that lists every Call ("Indie night"). */
  call?: string;
  act: { name: string; meta: string; photoSrc?: string };
  status: ApplicationStatus;
  /** "Shortlisted · neither side has confirmed yet", already formatted. */
  strip: string;
  /** For the list row: "14:02", "Yesterday". */
  time: string;
  unread: boolean;
  /** What the act sent with the application. */
  note?: string;
  /** Milestones between messages: "Sat 5 Sept · Velours applied". */
  events: { before: number; text: string }[];
  messages: VenueThreadMessage[];
  /** The venue can confirm from here (shortlisted, not yet confirmed by the venue). */
  canConfirm: boolean;
  /** Short replies to start from ("Yes, the kit is yours"). */
  quickReplies?: string[];
  /** The venue can't write any more (the act withdrew): this note replaces the composer. */
  closed?: string;
  applicationHref: string;
};

type GigMessagesProps = {
  copy: VenueGigCopy;
  lang: Locale;
  threads: VenueThread[];
  /** Conversations, newest activity first (the server sorts). */
  /** Applicants with no conversation yet: the venue can write first (decision 21 Nov 2026). */
  noMessages: { name: string; href: string; photoSrc?: string }[];
  moreInApplicants: number;
  /** Where the "+N" tile goes: the Applicants tab. */
  applicantsHref?: string;
  selectedId?: string;
  onConfirm?: (threadId: string) => void;
  /** Threads whose Confirm puts the act on the bill (the act already said yes): held a few seconds
   *  with Undo before onConfirm, as in Applicants (decision 14 Dec 2026). */
  holdConfirm?: string[];
  onSend?: (threadId: string, text: string) => void;
  /** A conversation was opened from the list (a thread id, or "group"): to mark it read. */
  onOpen?: (threadId: string) => void;
  /** The page title, when the list is its own section (Messages, every Call) rather than a Call's tab. */
  title?: string;
  /** The night's group chat (decision 29 Nov 2026): pinned above the conversations. */
  group?: VenueGroupChat;
  groupCopy?: GroupChatCopy;
  onSendGroup?: (text: string) => void;
};

export type VenueGroupChat = {
  /** "Indie night · Tue 15 Sept". */
  title: string;
  /** The acts on the bill (the venue is the viewer). */
  acts: GroupChatPerson[];
  /** Empty until the venue writes the first message. */
  items: GroupChatItem[];
  /** For the list row: "14:02", "Yesterday". */
  time?: string;
  unread?: boolean;
  cancelled?: boolean;
};

const GROUP = "group";
// Phones show the list alone, so no row looks selected there.
const phoneList = "max-md:aria-[current=page]:border-transparent max-md:aria-[current=page]:bg-transparent";

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

// A Call's Messages tab for the venue (Wonder: Venue Desktop Gig Messages; review 29 Nov 2026,
// benchmark artists.md §5: Badoo and Tinder). Applicants with no messages yet are a strip of photos
// on top (one tap to write first); the night's group chat is pinned ("Start a group chat" until the
// venue writes); then one list, newest first, with a Confirm pill where the venue must act. No
// turns: "Waiting on you" is the venue's to-do panel. The thread shows where the application
// stands, with Confirm in its header, and a few quick replies.
export function GigMessages({ copy: t, lang, title, threads: initial, noMessages, moreInApplicants, applicantsHref, selectedId, onConfirm, holdConfirm = [], onSend, onOpen, group: initialGroup, groupCopy: g, onSendGroup }: GigMessagesProps) {
  const m = t.messages;
  const [threads, setThreads] = useState(initial);
  const [openId, setOpenId] = useState(selectedId ?? initial[0]?.id);
  const [draft, setDraft] = useState("");
  const [group, setGroup] = useState(initialGroup);
  // Phones: the list first; a conversation opens full screen over it (Wonder: Venue Mobile Thread).
  const [phoneOpen, setPhoneOpen] = useState(false);
  const open = threads.find((th) => th.id === openId);
  const lastGroup = group?.items.findLast((x) => x.type === "message");

  // A confirm that puts an act on the bill waits a few seconds with Undo before it's sent, so the
  // act is never told by mistake (decision 14 Dec 2026, as in Applicants).
  const [held, setHeld] = useState<{ id: string; name: string }>();
  const heldRef = useRef<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const onConfirmRef = useRef(onConfirm);
  useEffect(() => {
    onConfirmRef.current = onConfirm;
  });
  function sendHeld() {
    const h = heldRef.current;
    heldRef.current = null;
    setHeld(undefined);
    if (h) {
      clearTimeout(h.timer);
      onConfirmRef.current?.(h.id);
    }
  }
  function confirm(th: VenueThread) {
    sendHeld(); // A confirm still held goes out before the next one.
    if (!holdConfirm.includes(th.id)) return onConfirm?.(th.id);
    heldRef.current = { id: th.id, timer: setTimeout(sendHeld, CONFIRM_HOLD_MS) };
    setHeld({ id: th.id, name: th.act.name });
  }
  function undoHeld() {
    if (heldRef.current) clearTimeout(heldRef.current.timer);
    heldRef.current = null;
    setHeld(undefined);
  }
  // Closing or reloading the tab during the hold would lose the confirm, so the browser asks first
  // (« Quitter le site ? », its own wording). Leaving inside the app sends it.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!heldRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      const h = heldRef.current;
      heldRef.current = null;
      if (h) {
        clearTimeout(h.timer);
        onConfirmRef.current?.(h.id);
      }
    };
  }, []);

  function sendGroup(body: string) {
    setGroup((x) => x && { ...x, time: "now", unread: false, items: [...x.items, { type: "message", id: `new-${x.items.length}`, author: { name: g?.you ?? "", kind: "venue" }, mine: true, body, time: "now" }] });
    onSendGroup?.(body);
  }

  function send() {
    const text = draft.trim();
    if (!text || !open) return;
    // Newest first: the conversation just answered moves to the top.
    setThreads((list) => [{ ...open, unread: false, time: "now", messages: [...open.messages, { from: "venue" as const, text, time: "now" }] }, ...list.filter((th) => th.id !== open.id)]);
    setDraft("");
    onSend?.(open.id, text);
  }

  return (
    <div className="grid min-h-0 flex-1 md:grid-cols-[20rem_minmax(0,1fr)]">
      <nav aria-label={m.label} className="flex flex-col gap-md overflow-y-auto px-2 py-md md:border-r">
        {title ? <h1 className="px-3 pt-2 text-display-sm font-title">{title}</h1> : null}
        {noMessages.length || moreInApplicants ? (
          <section aria-label={m.noMessages} className="flex flex-col gap-2">
            <GroupHeading count={noMessages.length + moreInApplicants} className="px-3">
              {m.noMessages}
            </GroupHeading>
            <ul className="flex gap-sm overflow-x-auto px-3 pb-1">
              {noMessages.map((a) => (
                <li key={a.name}>
                  <Link href={a.href} className="flex w-16 flex-col items-center gap-1 rounded-sm text-center outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span aria-hidden>
                      <Avatar kind="act" size="lg" name={a.name} src={a.photoSrc} />
                    </span>
                    <span className="w-full truncate text-caption">
                      <span className="sr-only">{fill(m.writeTo, { name: "" }).trim()} </span>
                      {a.name}
                    </span>
                  </Link>
                </li>
              ))}
              {moreInApplicants ? (
                <li>
                  <Link href={applicantsHref ?? "#"} className="flex w-16 flex-col items-center gap-1 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-caption text-muted-foreground">
                      +{moreInApplicants}
                      <span className="sr-only"> {m.moreSr}</span>
                    </span>
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>
        ) : null}
        <ul aria-label={m.conversations} className="flex flex-col">
          {group && g ? (
            <li
              onClickCapture={(e) => {
                e.preventDefault();
                setOpenId(GROUP);
                setPhoneOpen(true);
                onOpen?.(GROUP);
                setGroup((x) => x && { ...x, unread: false });
              }}
            >
              <ThreadRow
                href={`#${GROUP}`}
                className={phoneList}
                people={group.acts.length ? group.acts.map((a) => ({ name: a.name, src: a.photoSrc, kind: a.kind })) : undefined}
                icon={group.acts.length ? undefined : <UsersIcon />}
                selected={openId === GROUP}
                unreadLabel={m.unread}
                thread={{
                  name: group.title,
                  line: lastGroup ? `${g.title} · ${group.acts.map((a) => a.name).join(", ")}` : plural(g.startLine, group.acts.length),
                  preview: lastGroup && lastGroup.type === "message" ? (lastGroup.mine ? g.youLine.replace("{text}", lastGroup.body) : `${lastGroup.author.name}: ${lastGroup.body}`) : g.start,
                  time: group.time ?? "",
                  unread: group.unread && openId !== GROUP,
                }}
              />
            </li>
          ) : null}
          {threads.map((th) => (
            // The row is a link (it has its own address later); here it opens the thread beside the list.
            <li
              key={th.id}
              onClickCapture={(e) => {
                e.preventDefault();
                setOpenId(th.id);
                setPhoneOpen(true);
                onOpen?.(th.id);
                setThreads((all) => all.map((x) => (x.id === th.id ? { ...x, unread: false } : x)));
              }}
            >
              <ThreadRow
                kind="act"
                href={`#${th.id}`}
                className={phoneList}
                selected={th.id === openId}
                unreadLabel={m.unread}
                thread={{ name: th.act.name, coverSrc: th.act.photoSrc, line: [th.call, th.strip.split(" · ")[0]].filter(Boolean).join(" · "), preview: th.messages.at(-1)?.text ?? th.note ?? "", time: th.time, unread: th.unread, todo: th.canConfirm ? m.todoConfirm : undefined }}
              />
            </li>
          ))}
        </ul>
      </nav>

      <div className={cn("flex min-h-0 flex-col", phoneOpen ? "max-md:fixed max-md:inset-0 max-md:z-40 max-md:bg-background" : "max-md:hidden")}>
      {held ? (
        <div role="status" className="mx-inset-md mt-3 flex h-11 w-fit items-center gap-md rounded-card border bg-secondary pr-2 pl-4 text-label">
          {fill(m.held, { name: held.name })}
          <Button variant="ghost" size="sm" onClick={undoHeld} className="text-primary hover:text-primary">
            <Undo2Icon aria-hidden />
            {m.undo}
          </Button>
        </div>
      ) : null}
      {openId === GROUP && group && g ? (
        <GroupChat
          back={{ label: m.back, onClick: () => setPhoneOpen(false) }}
          copy={g}
          title={group.title}
          people={group.acts}
          items={group.items}
          notStarted={!lastGroup}
          canWrite={!group.cancelled && (!!group.acts.length || !!lastGroup)}
          readOnlyNote={group.cancelled ? g.cancelled : g.introNoActs}
          onSend={sendGroup}
        />
      ) : open ? (
        <section aria-label={open.act.name} className="flex min-h-0 flex-1 flex-col">
          <header className="flex items-center gap-sm border-b px-inset-md py-3 md:flex-wrap">
            <button type="button" onClick={() => setPhoneOpen(false)} aria-label={m.back} className="-ml-2 flex size-10 shrink-0 items-center justify-center rounded-full outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 md:hidden">
              <ChevronLeftIcon aria-hidden className="size-5" />
            </button>
            <Avatar kind="act" size="sm" name={open.act.name} src={open.act.photoSrc} className="max-md:hidden" />
            <div className="flex min-w-0 flex-1 flex-col">
              <h2 className="truncate text-body font-title">{open.act.name}</h2>
              <p className="truncate text-caption text-muted-foreground">{open.act.meta}</p>
            </div>
            <Button asChild variant="outline" size="sm" className="max-md:hidden">
              <Link href={open.applicationHref}>{m.viewApplication}</Link>
            </Button>
            {open.canConfirm && held?.id !== open.id ? (
              <Button size="sm" onClick={() => confirm(open)}>
                {fill(m.confirm, { name: open.act.name })}
              </Button>
            ) : null}
          </header>
          <p className="flex flex-wrap items-center gap-sm border-b px-inset-md py-2 text-caption text-muted-foreground">
            <StatusBadge group="application" status={open.status} lang={lang} />
            {open.strip.split(" · ").slice(1).join(" · ")}
          </p>

          <ol aria-label={open.act.name} className="flex flex-1 flex-col gap-sm overflow-y-auto px-inset-md py-md">
            {open.note ? (
              <li className="flex max-w-[80%] flex-col gap-1">
                <span className="text-caption text-muted-foreground">{m.note}</span>
                <p className="rounded-card bg-secondary px-4 py-3 text-body whitespace-pre-line">{open.note}</p>
              </li>
            ) : null}
            {open.messages.map((msg, i) => (
              <li key={i} className="flex flex-col gap-sm">
                {open.events
                  .filter((e) => e.before === i)
                  .map((e) => (
                    <p key={e.text} className="self-center text-caption text-muted-foreground">
                      {e.text}
                    </p>
                  ))}
                <div className={cn("flex max-w-[80%] flex-col gap-1", msg.from === "venue" ? "items-end self-end" : "items-start")}>
                  <p className={cn("rounded-card px-4 py-3 text-body whitespace-pre-line", msg.from === "venue" ? "bg-primary/16" : "bg-secondary")}>{msg.text}</p>
                  <span className="text-caption text-muted-foreground">
                    {msg.time}
                    {msg.from === "venue" && msg.seen ? ` · ${m.seen}` : ""}
                  </span>
                </div>
              </li>
            ))}
          </ol>

          {open.closed ? (
            <p className="border-t px-inset-md py-4 text-center text-caption text-muted-foreground">{open.closed}</p>
          ) : (
          <div className="flex flex-col gap-sm border-t px-inset-md py-3">
            {open.quickReplies?.length ? (
              <div className="flex flex-wrap gap-2">
                {open.quickReplies.map((reply) => (
                  <Button key={reply} variant="outline" size="sm" className="rounded-full" onClick={() => setDraft(reply)}>
                    {reply}
                  </Button>
                ))}
              </div>
            ) : null}
            <form
              className="flex items-end gap-sm"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <Textarea
                aria-label={fill(m.placeholder, { name: open.act.name })}
                placeholder={fill(m.placeholder, { name: open.act.name })}
                value={draft}
                rows={1}
                className="min-h-11"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              <Button type="submit" size="icon" aria-label={m.send} disabled={!draft.trim()}>
                <SendIcon aria-hidden />
              </Button>
            </form>
          </div>
          )}
        </section>
      ) : (
        <EmptyState>{m.empty}</EmptyState>
      )}
      </div>
    </div>
  );
}
