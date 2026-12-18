"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { ArrowUpIcon, ChevronLeftIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import type { GroupChatCopy } from "@/i18n/app/group-chat";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/showtime/empty-state";
import { Avatar } from "@/components/showtime/avatar";
import { StatusBadge } from "@/components/showtime/status-badge";
import { ThreadRow } from "@/components/showtime/thread-row";
import { GroupChat } from "@/components/showtime/group-chat";
import { ConfirmSideDialog } from "./confirm-side-dialog";
import { fill, shortDate } from "./format";
import type { ArtistApplication, ArtistGroupChat, ArtistThread, ThreadMessage } from "./types";

type ArtistInboxProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  threads: ArtistThread[];
  /** "YYYY-MM-DD" from the server. */
  today: string;
  /** The open conversation (an Application id). None: the list on phones, the newest on desktop. */
  selectedId?: string;
  /** Conversations live at `${inboxBase}/${applicationId}`, Calls at `${callBase}/${callId}`. */
  hrefs: { inboxBase: string; callBase: string; gigBase?: string };
  /** Group chats of the nights the act plays (decision 29 Nov 2026), pinned on top. */
  groups?: ArtistGroupChat[];
  groupCopy?: GroupChatCopy;
  /** Saving, on real pages: a message in a thread (Application id), in a group chat (its id), and Confirm availability. */
  onSend?: (applicationId: string, body: string) => void;
  onSendGroup?: (groupId: string, body: string) => void;
  onConfirm?: (applicationId: string) => void;
};

const locales = { en: enGB, fr };

// The artist's Messages (Wonder: Artist Inbox, Artist Message Thread, Artist Thread Venue Not
// Confirmed; desktop follows Venue Desktop Gig Messages: the list beside the thread). Private
// conversations are scoped to an Application (one per Call); a night the act plays can also have a
// group chat. One list, newest activity first, like the benchmark's messaging apps (artists.md §5:
// Badoo, Bumble, Tinder; review 29 Nov 2026): no turns, since a group message isn't addressed to
// anyone and "who wrote last" guesses wrong. What the application needs (a shortlist to confirm)
// is a pill from its status. Past and closed conversations fold away at the end (Posh).
export function ArtistInbox({ copy, lang, today, selectedId, hrefs, groupCopy: g, onSend, onSendGroup, onConfirm, ...props }: ArtistInboxProps) {
  const t = copy.inbox;
  const [threads, setThreads] = useState(props.threads);
  const [chats, setChats] = useState(props.groups ?? []);
  const [showPast, setShowPast] = useState(false);
  const selectedGroup = chats.find((x) => x.id === selectedId);
  const listed = threads.filter((x) => x.messages.length);
  const selected = threads.find((x) => x.application.id === selectedId) ?? (selectedGroup ? undefined : [...listed].sort((a, b) => last(b).at.localeCompare(last(a).at))[0]);

  // A conversation is past once its night is over or its application closed.
  const threadPast = (a: ArtistApplication) => !(a.status === "pending" || a.status === "retained" || (a.status === "accepted" && a.call.date >= today));
  type Entry = { key: string; at: string; past: boolean; row: React.ReactNode };
  const entries: Entry[] = [
    ...listed.map((x) => {
      const a = x.application;
      const m = last(x);
      return {
        key: a.id,
        at: m.at,
        past: threadPast(a),
        row: (
          <ThreadRow
            href={`${hrefs.inboxBase}/${a.id}`}
            selected={selectedId ? a.id === selectedId : undefined}
            unreadLabel={t.unread}
            thread={{
              name: a.call.venue.name,
              coverSrc: a.call.venue.coverSrc,
              line: [shortDate(a.call.date, lang), statusLabel(a, today, t), a.status === "retained" && a.artistConfirmed ? t.youConfirmed : null].filter(Boolean).join(" · "),
              preview: m.sender === "artist" ? fill(t.you, { text: m.body }) : m.body,
              time: rowTime(m.at, today, lang, t),
              unread: m.sender === "venue" && !m.read && a.id !== selectedId,
              todo: a.status === "retained" && !a.artistConfirmed ? t.todo.confirm : undefined,
            }}
          />
        ),
      };
    }),
    ...(g
      ? chats.map((x) => {
          const m = x.items.findLast((i) => i.type === "message");
          return {
            key: x.id,
            at: x.lastAt,
            past: x.date < today || !!x.cancelled,
            row: (
              <ThreadRow
                href={`${hrefs.inboxBase}/${x.id}`}
                people={x.people.map((p) => ({ name: p.name, src: p.photoSrc, kind: p.kind }))}
                selected={selectedId ? x.id === selectedId : undefined}
                unreadLabel={t.unread}
                thread={{
                  name: x.title,
                  line: `${g.title} · ${x.people.map((p) => p.name).join(", ")}`,
                  preview: m?.type === "message" ? (m.mine ? fill(g.youLine, { text: m.body }) : `${m.author.name}: ${m.body}`) : "",
                  time: rowTime(x.lastAt, today, lang, t),
                  unread: x.unread && x.id !== selectedId,
                }}
              />
            ),
          };
        })
      : []),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const current = entries.filter((e) => !e.past);
  const past = entries.filter((e) => e.past);

  function update(id: string, change: (x: ArtistThread) => ArtistThread) {
    setThreads((list) => list.map((x) => (x.application.id === id ? change(x) : x)));
  }

  return (
    <div className="flex min-h-0 flex-1 md:h-[calc(100dvh-4rem)] md:flex-none">
      <aside className={cn("w-full flex-col md:flex md:w-96 md:shrink-0 md:overflow-y-auto md:border-r", selectedId ? "hidden" : "flex")}>
        <h1 className="px-inset-md pt-inset-md pb-sm text-display-sm font-title md:px-inset-lg md:pt-lg md:text-title-lg">{t.title}</h1>
        {entries.length === 0 ? (
          <EmptyState>{t.empty}</EmptyState>
        ) : (
          <div className="flex flex-col gap-1 px-2 pt-sm md:px-3">
            <ul aria-label={t.conversations} className="flex flex-col">
              {current.map((e) => (
                <li key={e.key}>{e.row}</li>
              ))}
            </ul>
            {past.length ? (
              <>
                <Button variant="link" className="w-fit px-3 text-muted-foreground" aria-expanded={showPast} aria-controls="inbox-past" onClick={() => setShowPast(!showPast)}>
                  {showPast ? t.hidePast : fill(t.past, { n: past.length })}
                </Button>
                {showPast ? (
                  <ul id="inbox-past" aria-label={fill(t.past, { n: past.length })} className="flex flex-col">
                    {past.map((e) => (
                      <li key={e.key}>{e.row}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : null}
          </div>
        )}
        <p className="mt-auto px-inset-lg py-lg text-center text-caption text-muted-foreground">{t.rules}</p>
      </aside>

      <section className={cn("min-w-0 flex-1 flex-col", selectedId ? "flex" : "hidden md:flex")}>
        {selectedGroup && g ? (
          <div className="flex h-dvh flex-col md:h-full">
            <GroupChat
              copy={g}
              title={selectedGroup.title}
              people={selectedGroup.people}
              items={selectedGroup.items}
              canWrite={!selectedGroup.cancelled}
              back={{ href: hrefs.inboxBase, label: t.back }}
              action={
                hrefs.gigBase ? (
                  <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
                    <Link href={`${hrefs.gigBase}/${selectedGroup.applicationId}`}>{t.viewGig}</Link>
                  </Button>
                ) : null
              }
              onSend={(body) => {
                onSendGroup?.(selectedGroup.id, body);
                setChats((list) =>
                  list.map((x) =>
                    x.id === selectedGroup.id ? { ...x, items: [...x.items, { type: "message", id: `new-${x.items.length}`, author: { name: g.you, kind: "act" }, mine: true, body, time: format(new Date(), "HH:mm") }] } : x,
                  ),
                );
              }}
            />
          </div>
        ) : selected ? (
          <Thread
            key={selected.application.id}
            copy={copy}
            lang={lang}
            today={today}
            thread={selected}
            hrefs={hrefs}
            onSend={(body) => {
              onSend?.(selected.application.id, body);
              update(selected.application.id, (x) => ({ ...x, messages: [...x.messages, { id: `new-${x.messages.length}`, sender: "artist", body, at: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"), read: false }] }));
            }}
            onConfirm={() => {
              onConfirm?.(selected.application.id);
              update(selected.application.id, (x) => {
                const a = x.application;
                if (!a.venueConfirmed) return { ...x, application: { ...a, artistConfirmed: true } };
                // Joining puts the act on the bill, so the count counts it (the server returns it in lineup).
                return { ...x, application: { ...a, artistConfirmed: true, status: "accepted", decidedOn: today, call: { ...a.call, lineup: [...a.call.lineup, { name: "", meta: "" }] } } };
              });
            }}
          />
        ) : (
          <p className="m-auto text-body text-muted-foreground">{t.pick}</p>
        )}
      </section>
    </div>
  );
}

type ThreadProps = {
  copy: ArtistAppCopy;
  lang: Locale;
  today: string;
  thread: ArtistThread;
  hrefs: ArtistInboxProps["hrefs"];
  onSend: (body: string) => void;
  onConfirm: () => void;
};

function Thread({ copy, lang, today, thread, hrefs, onSend, onConfirm }: ThreadProps) {
  const t = copy.inbox;
  const a = thread.application;
  const venue = a.call.venue.name;
  const [draft, setDraft] = useState("");
  const [confirming, setConfirming] = useState(false);
  const end = useRef<HTMLLIElement>(null);
  const played = a.status === "accepted" && a.call.date < today;
  const yourMove = a.status === "retained" && !a.artistConfirmed;

  const strip =
    a.status === "retained"
      ? a.artistConfirmed
        ? t.strip.youConfirmed
        : a.venueConfirmed
          ? t.strip.offered
          : t.strip.shortlisted
      : played
        ? t.strip.played
        : t.strip[a.status];

  // Data model (Message): the venue can write at any stage; the artist replies, and can only start
  // once shortlisted. A closed application closes the conversation.
  const closed = a.status === "declined" || a.status === "withdrawn";
  const canWrite = !closed && (a.status !== "pending" || thread.messages.some((m) => m.sender === "venue"));

  // The application's milestones sit between the messages, with their date.
  type Item = { at: string } & ({ kind: "event"; text: string } | { kind: "note"; text: string } | { kind: "message"; message: ThreadMessage });
  const items: Item[] = [
    { kind: "event" as const, at: `${a.appliedOn}T00:00:00`, text: fill(t.events.applied, { date: shortDate(a.appliedOn, lang) }) },
    ...(a.note ? [{ kind: "note" as const, at: `${a.appliedOn}T00:00:01`, text: a.note }] : []),
    ...(a.shortlistedOn ? [{ kind: "event" as const, at: `${a.shortlistedOn}T00:00:00`, text: fill(t.events.shortlisted, { date: shortDate(a.shortlistedOn, lang), venue }) }] : []),
    ...(a.status === "accepted" && a.decidedOn ? [{ kind: "event" as const, at: `${a.decidedOn}T23:59:59`, text: fill(t.events.confirmed, { date: shortDate(a.decidedOn, lang) }) }] : []),
    ...thread.messages.map((message) => ({ kind: "message" as const, at: message.at, message })),
  ].sort((x, y) => x.at.localeCompare(y.at));
  const lastArtist = [...thread.messages].reverse().find((m) => m.sender === "artist");

  function send() {
    const body = draft.trim();
    if (!body) return;
    onSend(body);
    setDraft("");
    requestAnimationFrame(() => end.current?.scrollIntoView({ block: "end" }));
  }

  return (
    <div className="flex h-dvh flex-col md:h-full">
      <header className="flex items-center gap-sm border-b px-inset-md py-3 md:px-inset-lg">
        <Link href={hrefs.inboxBase} aria-label={t.back} className="-ml-2 flex size-10 items-center justify-center rounded-full hover:bg-overlay-hover md:hidden">
          <ChevronLeftIcon aria-hidden className="size-5" />
        </Link>
        <Avatar kind="venue" name={venue} src={a.call.venue.coverSrc} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-body font-title">{venue}</h2>
          <p className="truncate text-caption text-muted-foreground">
            {shortDate(a.call.date, lang)} · {a.call.doors}
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
          <Link href={a.status === "accepted" && hrefs.gigBase ? `${hrefs.gigBase}/${a.id}` : `${hrefs.callBase}/${a.call.id}`}>{a.status === "accepted" && hrefs.gigBase ? t.viewGig : t.viewCall}</Link>
        </Button>
      </header>

      <div className="flex items-center gap-sm border-b bg-card px-inset-md py-3 md:px-inset-lg">
        <StatusBadge group="application" status={a.status} lang={lang} />
        <p className="min-w-0 flex-1 text-caption text-muted-foreground">{fill(strip, { venue })}</p>
        {yourMove ? (
          <Button size="sm" onClick={() => setConfirming(true)} className="shrink-0">
            {copy.applications.confirm}
          </Button>
        ) : null}
      </div>

      <ol aria-label={t.title} className="flex flex-1 flex-col gap-2 overflow-y-auto px-inset-md py-lg md:px-inset-lg">
        {items.map((item, i) => {
          const prev = items[i - 1];
          const day = item.at.slice(0, 10);
          const newDay = item.kind === "message" && (!prev || prev.at.slice(0, 10) !== day);
          const next = items[i + 1];
          const endOfGroup = item.kind === "message" && !(next?.kind === "message" && next.message.sender === item.message.sender && next.at.slice(0, 10) === day);
          if (item.kind === "event") {
            return (
              <li key={`e${i}`} className="py-2 text-center text-caption text-muted-foreground">
                {item.text}
              </li>
            );
          }
          if (item.kind === "note") {
            return (
              <li key="note" className="flex flex-col items-end gap-1">
                <span className="text-caption text-muted-foreground">{t.note}</span>
                <p className="max-w-[80%] rounded-card border px-4 py-3 text-body whitespace-pre-line">{item.text}</p>
              </li>
            );
          }
          const m = item.message;
          const mine = m.sender === "artist";
          return (
            <li key={m.id} className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}>
              {newDay ? <span className="self-center py-2 text-caption text-muted-foreground">{dayLabel(day, today, lang, t)}</span> : null}
              <p className={cn("max-w-[80%] rounded-card px-4 py-3 text-body whitespace-pre-line", mine ? "bg-primary/15" : "bg-card")}>{m.body}</p>
              {endOfGroup ? (
                <span className="text-caption text-muted-foreground">
                  {m.at.slice(11, 16)}
                  {mine && m.id === lastArtist?.id && m.read ? ` · ${t.read}` : null}
                </span>
              ) : null}
            </li>
          );
        })}
        <li ref={end} aria-hidden />
      </ol>

      <div className="border-t px-inset-md py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-inset-lg">
        {canWrite ? (
          <form
            className="flex items-end gap-sm"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder={fill(t.placeholder, { venue })}
              aria-label={fill(t.placeholder, { venue })}
              className="max-h-40 min-h-11 resize-none rounded-3xl px-4 py-2.5"
            />
            <Button type="submit" size="icon" aria-label={t.send} disabled={!draft.trim()} className="size-11 shrink-0 rounded-full">
              <ArrowUpIcon aria-hidden />
            </Button>
          </form>
        ) : (
          <p className="py-2 text-center text-caption text-muted-foreground">{closed ? t.closed : fill(t.cantWrite, { venue })}</p>
        )}
      </div>

      {confirming ? (
        <ConfirmSideDialog
          copy={copy}
          lang={lang}
          application={a}
          onOpenChange={(open) => !open && setConfirming(false)}
          onConfirm={() => {
            onConfirm();
            setConfirming(false);
          }}
        />
      ) : null}
    </div>
  );
}

function last(thread: ArtistThread) {
  return thread.messages[thread.messages.length - 1]!;
}

function statusLabel(a: ArtistApplication, today: string, t: ArtistAppCopy["inbox"]) {
  return a.status === "accepted" && a.call.date < today ? t.status.played : t.status[a.status];
}

/** "14:02" today, "Yesterday", "Mon" this week, then "12 Sept". */
function rowTime(at: string, today: string, lang: Locale, t: ArtistAppCopy["inbox"]) {
  const days = differenceInCalendarDays(parseISO(today), parseISO(at.slice(0, 10)));
  if (days <= 0) return at.slice(11, 16);
  if (days === 1) return t.yesterday;
  if (days < 7) return format(parseISO(at), "EEE", { locale: locales[lang] });
  return format(parseISO(at), "d MMM", { locale: locales[lang] });
}

/** "Today", "Yesterday", or "Mon 7 Sept" between messages. */
function dayLabel(day: string, today: string, lang: Locale, t: ArtistAppCopy["inbox"]) {
  if (day === today) return t.today;
  if (day === format(addDays(parseISO(today), -1), "yyyy-MM-dd")) return t.yesterday;
  return shortDate(day, lang);
}
