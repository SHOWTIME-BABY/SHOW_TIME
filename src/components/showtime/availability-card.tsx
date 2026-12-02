import Link from "next/link";
import { LockIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Badge } from "@/components/ui/badge";
import { StatusBadge, type AvailabilityStatus } from "@/components/showtime/status-badge";

export type AvailabilityCardData = {
  venueName: string;
  coverSrc?: string;
  /** "Fixed rate", "Door split"… translated. */
  payType: string;
  /** "€100", "70 / 30"; empty when there's nothing to show. */
  payAmount?: string;
  /** Logged-out visitors don't see the pay (decided 2 Dec 2026): the line shown instead, "Sign up to see the pay". payType and payAmount are ignored. */
  payHidden?: string;
  /** "Sat 10 Oct · Indie weekend": the date, then the title or the genres when there's no title. */
  dateLine: string;
  genres: string[];
  /** The ADR 0004 count line: "Looking for 3 acts", "1 of 3 acts confirmed". */
  countLine: string;
  /** Row layout: date and doors, shown in the accent colour first: "Tue 15 Sept · 20:00". */
  when?: string;
  /** Row layout: the Call's title, or its genres when it has none: "Rock, Indie +5". */
  subtitle?: string;
  /** Row layout: the status badge beside the count line. */
  status?: AvailabilityStatus;
};

type AvailabilityCardProps = {
  call: AvailabilityCardData;
  /** How many genre chips before "+N" (stacked layout). */
  maxGenres?: number;
  /** stacked = big photo on top (Post a Call preview); row = thumbnail beside the facts (artist feed). */
  layout?: "stacked" | "row";
  /** Row layout: the Call page the card opens. */
  href?: string;
  /** Row layout: the status badge's language. */
  lang?: Locale;
};

// A Call as artists see it in their feed (Wonder: the Post a Call preview and the artist
// Call Feed cards). Named after the entity (glossary): Availability, shown as "Call" / "Date".
export function AvailabilityCard({ call, maxGenres = 2, layout = "stacked", href, lang = "en" }: AvailabilityCardProps) {
  if (layout === "row") return <AvailabilityRow call={call} href={href} lang={lang} />;
  const shown = call.genres.slice(0, maxGenres);
  const hidden = call.genres.length - shown.length;

  return (
    <article className="overflow-hidden rounded-card border bg-card">
      {call.coverSrc ? (
        // Venue photos can be local previews (blob: URLs), which next/image can't optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={call.coverSrc} alt="" className="aspect-[16/7] w-full object-cover" />
      ) : (
        <div aria-hidden className="aspect-[16/7] w-full bg-secondary" />
      )}
      <div className="flex flex-col gap-xs p-inset-md">
        <div className="flex items-start justify-between gap-sm">
          <h3 className="text-title-sm font-title">{call.venueName}</h3>
          {call.payHidden ? (
            <p className="flex shrink-0 items-center gap-1.5 text-label text-muted-foreground">
              <LockIcon aria-hidden className="size-3.5" />
              {call.payHidden}
            </p>
          ) : (
            <p className="flex shrink-0 items-center gap-sm">
              <Badge variant="outline" className="font-mono">
                {call.payType}
              </Badge>
              {call.payAmount && <span className="text-title-sm font-title">{call.payAmount}</span>}
            </p>
          )}
        </div>
        <div className="flex items-start justify-between gap-sm">
          <p className="text-body">{call.dateLine}</p>
          {shown.length > 0 && (
            <ul className="flex shrink-0 flex-wrap justify-end gap-xs">
              {shown.map((genre) => (
                <li key={genre}>
                  <Badge variant="secondary">{genre}</Badge>
                </li>
              ))}
              {hidden > 0 && (
                <li>
                  <Badge variant="secondary">+{hidden}</Badge>
                </li>
              )}
            </ul>
          )}
        </div>
        <p className="text-caption text-muted-foreground">{call.countLine}</p>
      </div>
    </article>
  );
}

// The feed's card (Wonder: Artist Call Feed): a small venue photo, then date in the accent colour,
// venue and pay, the night's title or genres with the pay type, and status with the count line.
// Benchmark (Spotify, DICE): the date matters more than the photo, which repeats per venue.
function AvailabilityRow({ call, href, lang }: { call: AvailabilityCardData; href?: string; lang: Locale }) {
  const body = (
    <>
      {call.coverSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={call.coverSrc} alt="" className="size-21 shrink-0 rounded-sm object-cover" />
      ) : (
        <span aria-hidden className="size-21 shrink-0 rounded-sm bg-secondary" />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {call.when ? <span className="text-caption text-primary">{call.when}</span> : null}
        <span className="flex items-baseline justify-between gap-sm">
          <span className="truncate text-title-sm font-title">{call.venueName}</span>
          {call.payAmount && !call.payHidden ? <span className="shrink-0 text-title-sm font-title">{call.payAmount}</span> : null}
        </span>
        <span className="flex items-baseline justify-between gap-sm">
          <span className="truncate text-label text-muted-foreground">{call.subtitle ?? call.genres.join(", ")}</span>
          {call.payHidden ? (
            <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
              <LockIcon aria-hidden className="size-3" />
              {call.payHidden}
            </span>
          ) : (
            <span className="shrink-0 font-mono text-caption text-muted-foreground">{call.payType}</span>
          )}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-sm">
          {call.status ? <StatusBadge group="availability" status={call.status} lang={lang} /> : null}
          <span className="text-caption">{call.countLine}</span>
        </span>
      </span>
    </>
  );
  const className = "flex items-center gap-sm rounded-card border bg-card p-3";
  return href ? (
    <Link href={href} className={`${className} outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50`}>
      {body}
    </Link>
  ) : (
    <article className={className}>{body}</article>
  );
}
