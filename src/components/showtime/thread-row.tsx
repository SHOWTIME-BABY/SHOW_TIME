import Link from "next/link";
import { cn } from "@/lib/utils";

export type ThreadRowData = {
  venueName: string;
  coverSrc?: string;
  /** "Tue 15 Sept · Shortlisted · You confirmed", already formatted. */
  line: string;
  /** The last message, "You: …" when the act sent it. */
  preview: string;
  /** "14:02", "Yesterday", "12 Sept". */
  time: string;
  /** The last venue message hasn't been read. */
  unread?: boolean;
};

type ThreadRowProps = {
  thread: ThreadRowData;
  href: string;
  /** The conversation open beside the list (desktop). */
  selected?: boolean;
  /** Screen-reader word for the dot: "unread". */
  unreadLabel: string;
  className?: string;
};

// One conversation in the artist's Inbox (Wonder: Artist Inbox): venue photo, venue and time,
// the date and where the application stands, and the last message with a pink dot while unread.
export function ThreadRow({ thread, href, selected, unreadLabel, className }: ThreadRowProps) {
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
      {thread.coverSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thread.coverSrc} alt="" className="size-12 shrink-0 rounded-sm object-cover" />
      ) : (
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-secondary text-label font-title text-muted-foreground">
          {thread.venueName.charAt(0)}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-body font-title">{thread.venueName}</span>
          <span className={cn("shrink-0 text-caption whitespace-nowrap", thread.unread ? "font-title text-foreground" : "text-muted-foreground")}>{thread.time}</span>
        </span>
        <span className="truncate text-caption text-muted-foreground">{thread.line}</span>
        <span className="flex items-center gap-2">
          <span className={cn("min-w-0 flex-1 truncate text-label", thread.unread ? "text-foreground" : "text-muted-foreground")}>{thread.preview}</span>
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
