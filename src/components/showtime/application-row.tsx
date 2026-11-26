import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { StatusBadge, type ApplicationStatus } from "./status-badge";

export type ApplicationRowData = {
  venueName: string;
  coverSrc?: string;
  /** "Tue 15 Sept · 20:00 · Indie night", already formatted. */
  when: string;
  status: ApplicationStatus;
  /** Secondary line: "Applied Mon 23 Nov · applications close Sat 28 Nov". */
  note?: string;
  /** What happens next, when it's the artist's move: "La Dame de Canton offered you the slot…". Pink. */
  nextStep?: string;
};

type ApplicationRowProps = {
  application: ApplicationRowData;
  lang: Locale;
  /** The Call page (later the Gig page once confirmed). */
  href: string;
  /** Buttons under the row, only when the artist has something to do (shortlisted). */
  actions?: React.ReactNode;
  className?: string;
};

// One of the act's applications (benchmark: LinkedIn job tracker, Alan orders; Wonder: Artist
// Inbox rows). Venue photo, venue, date and Call, the status badge on the right, and one line on
// where it stands. Shortlisted rows add their next step in pink and the buttons under it: that's
// the only status where the artist has something to do.
export function ApplicationRow({ application, lang, href, actions, className }: ApplicationRowProps) {
  const initials = application.venueName
    .split(/\s+/)
    .filter((word) => /\p{L}/u.test(word[0] ?? ""))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");

  return (
    <div className={cn("flex flex-col rounded-card", actions ? "bg-card" : null, className)}>
      <Link
        href={href}
        className="flex items-start gap-sm rounded-card p-3 outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {application.coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={application.coverSrc} alt="" className="size-14 shrink-0 rounded-sm object-cover" />
        ) : (
          <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-secondary text-label font-title text-muted-foreground">
            {initials}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2">
            <span className="line-clamp-2 text-body font-title">{application.venueName}</span>
            <StatusBadge group="application" status={application.status} lang={lang} />
          </span>
          <span className="truncate text-caption text-muted-foreground">{application.when}</span>
          {application.note ? <span className="text-caption text-muted-foreground">{application.note}</span> : null}
          {application.nextStep ? <span className="text-caption font-title text-primary">{application.nextStep}</span> : null}
        </span>
      </Link>
      {actions ? <div className="flex flex-wrap gap-sm px-3 pb-3 pl-20">{actions}</div> : null}
    </div>
  );
}
