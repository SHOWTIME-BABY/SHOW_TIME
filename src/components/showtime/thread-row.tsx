import type { ReactNode } from "react";
import Link from "next/link";
import { Avatar } from "@/components/showtime/avatar";
import { cn } from "@/lib/utils";

export type ThreadRowData = {
  /** The other side: the venue (artist Inbox) or the act (venue Messages). */
  name: string;
  coverSrc?: string;
  /** "Tue 15 Sept · Shortlisted · You confirmed", already formatted. */
  line: string;
  /** The last message, "You: …" when the act sent it. */
  preview: string;
  /** "14:02", "Yesterday", "12 Sept". */
  time: string;
  /** The last venue message hasn't been read. */
  unread?: boolean;
  /** What the application needs from the viewer, from its status ("Confirm availability"), never
   *  guessed from who wrote last. One short word ("Confirm"): a pink pill at the end of the last line. */
  todo?: string;
};

type ThreadRowProps = {
  thread: ThreadRowData;
  href: string;
  /** The conversation open beside the list (desktop). */
  selected?: boolean;
  /** Screen-reader word for the dot: "unread". */
  unreadLabel: string;
  /** venue (default, artist Inbox) or act (venue Messages): the photo's shape. */
  kind?: "venue" | "act";
  /** In place of the photo, for a row that isn't one person. Decorative. */
  icon?: ReactNode;
  /** A group chat: the first two people's photos, overlapped, in place of one photo. Decorative. */
  people?: { name: string; src?: string; kind: "venue" | "act" }[];
  className?: string;
};

// One conversation in the artist's Inbox (Wonder: Artist Inbox): venue photo, venue and time,
// the date and where the application stands, and the last message with a pink dot while unread.
export function ThreadRow({ thread, href, selected, unreadLabel, kind = "venue", icon, people, className }: ThreadRowProps) {
  return (
    <Link
      href={href}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "flex items-start gap-sm rounded-card border border-transparent p-3 outline-none",
        "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-[current=page]:border-border aria-[current=page]:bg-card",
        className,
      )}
    >
      {people?.length ? (
        <span aria-hidden className="relative size-12 shrink-0">
          {people.slice(0, 2).map((p, i) => (
            <Avatar key={p.name} kind={p.kind} size="xs" name={p.name} src={p.src} className={cn("absolute size-8 ring-2 ring-background", i === 0 ? "top-0 left-0" : "right-0 bottom-0")} />
          ))}
        </span>
      ) : icon ? (
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground [&_svg]:size-5">
          {icon}
        </span>
      ) : (
        <Avatar kind={kind} size="lg" name={thread.name} src={thread.coverSrc} />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-body font-title">{thread.name}</span>
          <span className={cn("shrink-0 text-caption whitespace-nowrap", thread.unread ? "font-title text-foreground" : "text-muted-foreground")}>{thread.time}</span>
        </span>
        <span className="truncate text-caption text-muted-foreground">{thread.line}</span>
        <span className="flex items-center gap-2">
          <span className={cn("min-w-0 flex-1 truncate text-label", thread.unread ? "text-foreground" : "text-muted-foreground")}>{thread.preview}</span>
          {thread.todo ? <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-caption font-title text-primary">{thread.todo}</span> : null}
          {thread.unread ? (
            <span className="size-1.5 shrink-0 rounded-full bg-primary">
              <span className="sr-only">({unreadLabel})</span>
            </span>
          ) : null}
        </span>
      </span>
    </Link>
  );
}
