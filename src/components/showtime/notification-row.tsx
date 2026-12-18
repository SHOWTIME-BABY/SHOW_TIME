import Link from "next/link";
import { Avatar } from "@/components/showtime/avatar";
import { cn } from "@/lib/utils";

export type NotificationTone = "accent" | "warning" | "muted";

export type NotificationRowData = {
  /** What changed: "Le Grand Ampli shortlisted you". */
  title: string;
  /** Which Call: "Indie concert · Tue 15 Sept". */
  detail?: string;
  /** "2h", "1d", "8 Sept". */
  time: string;
  unread?: boolean;
  /** A kind label above the title ("Shortlisted"), coloured like its status. Artist side. */
  label?: { text: string; tone: NotificationTone };
  /** The venue's photo (artist side). */
  image?: { name: string; src?: string };
  /** One thing to do right from the row ("Confirm availability", "Reply"). */
  action?: { label: string; href: string };
};

type NotificationRowProps = {
  notification: NotificationRowData;
  /** Makes the whole row a link (venue panel). Leave out when the row has an action. */
  href?: string;
  /** Screen-reader word for the dot: "unread". */
  unreadLabel: string;
  className?: string;
};

const tones: Record<NotificationTone, string> = {
  accent: "text-primary",
  warning: "text-status-availability-open",
  muted: "text-muted-foreground",
};

// One piece of news (Wonder: Artist Notifications, Notifications Panel; benchmark artists.md §6:
// eBay's coloured label and one action link, Best Buy's date groups). A pink dot while unread.
// Either the whole row is a link (venue panel) or it carries one action link (artist page), never
// both, so there's one target per row.
export function NotificationRow({ notification: n, href, unreadLabel, className }: NotificationRowProps) {
  const body = (
    <>
      <span aria-hidden className={cn("mt-2 size-1.5 shrink-0 rounded-full", n.unread ? "bg-primary" : "bg-transparent")} />
      {n.image ? <Avatar kind="venue" size="md" name={n.image.name} src={n.image.src} /> : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {n.label ? <span className={cn("text-caption font-title", tones[n.label.tone])}>{n.label.text}</span> : null}
        <span className={cn("text-body", n.unread ? "font-title text-foreground" : "text-foreground")}>
          {n.title}
          {n.unread ? <span className="sr-only"> ({unreadLabel})</span> : null}
        </span>
        {n.detail ? <span className="text-label text-muted-foreground">{n.detail}</span> : null}
        {n.action ? (
          <Link href={n.action.href} className="mt-1 w-fit text-label font-title underline underline-offset-4 outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50">
            {n.action.label}
            <span className="sr-only">: {n.title}</span>
          </Link>
        ) : null}
      </span>
      <span className="shrink-0 text-caption whitespace-nowrap text-muted-foreground tabular-nums">{n.time}</span>
    </>
  );
  const row = "flex items-start gap-sm px-inset-md py-3";
  return href && !n.action ? (
    <Link href={href} className={cn(row, "outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset", className)}>
      {body}
    </Link>
  ) : (
    <div className={cn(row, className)}>{body}</div>
  );
}
