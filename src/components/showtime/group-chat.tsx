"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpIcon, ChevronLeftIcon } from "lucide-react";
import type { GroupChatCopy } from "@/i18n/app/group-chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/showtime/avatar";
import { cn } from "@/lib/utils";

export type GroupChatPerson = { name: string; kind: "venue" | "act"; photoSrc?: string };

export type GroupChatItem =
  | {
      type: "message";
      id: string;
      author: GroupChatPerson;
      /** Written by whoever is looking. */
      mine: boolean;
      body: string;
      /** "14:02", already formatted. */
      time: string;
      /** "Today", "Mon 7 Sept": shown above the message when the day changes. */
      day?: string;
    }
  /** "Velours joined the bill": between messages, already formatted. */
  | { type: "event"; id: string; text: string };

type GroupChatProps = {
  copy: GroupChatCopy;
  /** The night: "Indie concert · Sat 12 Sept". */
  title: string;
  /** Everyone in the chat but the viewer: the venue and the acts on the bill. */
  people: GroupChatPerson[];
  items: GroupChatItem[];
  /** False on a cancelled night (read-only) or, for an act, before the venue opened it. */
  canWrite: boolean;
  /** The venue, before anyone wrote: an intro and "Write the first message". */
  notStarted?: boolean;
  /** Under the composer instead of it when canWrite is false. */
  readOnlyNote?: string;
  onSend?: (body: string) => void;
  /** Phones: back to the list, a link or (inside a list-and-thread screen) a button. */
  back?: { label: string } & ({ href: string } | { onClick: () => void });
  /** Header action, e.g. "View the gig". */
  action?: ReactNode;
  className?: string;
};

// One chat for everyone on a night's bill (decision 29 Nov 2026): the venue opens it, the acts on
// the bill read and reply. Unlike a private thread, several people write, so each run of messages
// from someone else starts with their photo and name. Used by the venue's Messages tab and the
// artist's Inbox.
export function GroupChat({ copy: t, title, people, items, canWrite, notStarted, readOnlyNote, onSend, back, action, className }: GroupChatProps) {
  const [draft, setDraft] = useState("");
  const titleId = useId();
  const end = useRef<HTMLLIElement>(null);

  function send() {
    const body = draft.trim();
    if (!body) return;
    onSend?.(body);
    setDraft("");
    requestAnimationFrame(() => end.current?.scrollIntoView({ block: "end" }));
  }

  return (
    <section aria-labelledby={titleId} className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <header className="flex items-center gap-sm border-b px-inset-md py-3 md:px-inset-lg">
        {back && "href" in back ? (
          <Link href={back.href} aria-label={back.label} className="-ml-2 flex size-10 items-center justify-center rounded-full hover:bg-overlay-hover md:hidden">
            <ChevronLeftIcon aria-hidden className="size-5" />
          </Link>
        ) : back ? (
          <button type="button" onClick={back.onClick} aria-label={back.label} className="-ml-2 flex size-10 items-center justify-center rounded-full outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 md:hidden">
            <ChevronLeftIcon aria-hidden className="size-5" />
          </button>
        ) : null}
        <div aria-hidden className="flex shrink-0 -space-x-2">
          {people.slice(0, 3).map((p) => (
            <Avatar key={p.name} kind={p.kind} size="sm" name={p.name} src={p.photoSrc} className="ring-2 ring-background" />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 id={titleId} className="truncate text-body font-title">{title}</h2>
          <p className="truncate text-caption text-muted-foreground">{people.map((p) => p.name).join(", ")}</p>
        </div>
        {action}
      </header>

      {/* Focusable so keyboard users can scroll the history. */}
      <ol aria-label={t.title} tabIndex={0} className="flex flex-1 flex-col gap-2 overflow-y-auto px-inset-md py-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset md:px-inset-lg">
        {notStarted ? (
          <li className="m-auto max-w-sm text-center text-label text-muted-foreground">{people.some((p) => p.kind === "act") ? t.intro : t.introNoActs}</li>
        ) : null}
        {items.map((item, i) => {
          if (item.type === "event") {
            return (
              <li key={item.id} className="py-2 text-center text-caption text-muted-foreground">
                {item.text}
              </li>
            );
          }
          const prev = items[i - 1];
          const next = items[i + 1];
          const sameAs = (other: GroupChatItem | undefined) => other?.type === "message" && other.author.name === item.author.name && !other.day;
          const startsRun = !sameAs(prev) || !!item.day;
          const endsRun = !(next?.type === "message" && next.author.name === item.author.name && !next.day);
          return (
            <li key={item.id} className={cn("flex flex-col gap-1", item.mine ? "items-end" : "items-start", startsRun && i > 0 && "pt-2")}>
              {item.day ? <span className="self-center py-2 text-caption text-muted-foreground">{item.day}</span> : null}
              <div className={cn("flex max-w-[85%] items-end gap-2", item.mine && "flex-row-reverse")}>
                {item.mine ? null : endsRun ? (
                  <Avatar kind={item.author.kind} size="sm" name={item.author.name} src={item.author.photoSrc} />
                ) : (
                  <span aria-hidden className="size-10 shrink-0" />
                )}
                <div className={cn("flex min-w-0 flex-col gap-1", item.mine ? "items-end" : "items-start")}>
                  {/* The writer's name is read on every message, shown once per run. */}
                  {item.mine ? (
                    <span className="sr-only">{t.you}:</span>
                  ) : (
                    <span className={cn("text-caption font-title text-muted-foreground", !startsRun && "sr-only")}>{item.author.name}</span>
                  )}
                  <p className={cn("rounded-card px-4 py-3 text-body whitespace-pre-line", item.mine ? "bg-primary/15" : "bg-card")}>{item.body}</p>
                  {endsRun ? <span className="text-caption text-muted-foreground">{item.time}</span> : null}
                </div>
              </div>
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
              maxLength={4000}
              placeholder={notStarted ? t.firstPlaceholder : t.placeholder}
              aria-label={notStarted ? t.firstPlaceholder : t.placeholder}
              className="max-h-40 min-h-11 resize-none rounded-3xl px-4 py-2.5"
            />
            <Button type="submit" size="icon" aria-label={t.send} disabled={!draft.trim()} className="size-11 shrink-0 rounded-full">
              <ArrowUpIcon aria-hidden />
            </Button>
          </form>
        ) : (
          <p className="py-2 text-center text-caption text-muted-foreground">{readOnlyNote ?? t.cancelled}</p>
        )}
      </div>
    </section>
  );
}
