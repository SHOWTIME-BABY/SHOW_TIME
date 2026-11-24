import { Badge } from "@/components/ui/badge";

export type AvailabilityCardData = {
  venueName: string;
  coverSrc?: string;
  /** "Fixed rate", "Door split"… translated. */
  payType: string;
  /** "€100", "70 / 30"; empty when there's nothing to show. */
  payAmount?: string;
  /** "Sat 10 Oct · Indie weekend": the date, then the title or the genres when there's no title. */
  dateLine: string;
  genres: string[];
  /** The ADR 0004 count line: "Looking for 3 acts", "1 of 3 acts confirmed". */
  countLine: string;
};

type AvailabilityCardProps = {
  call: AvailabilityCardData;
  /** How many genre chips before "+N". */
  maxGenres?: number;
};

// A Call as artists see it in their feed (Wonder: the Post a Call preview and the artist
// Call Feed cards). Named after the entity (glossary): Availability, shown as "Call" / "Date".
export function AvailabilityCard({ call, maxGenres = 2 }: AvailabilityCardProps) {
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
          <p className="flex shrink-0 items-center gap-sm">
            <Badge variant="outline" className="font-mono">
              {call.payType}
            </Badge>
            {call.payAmount && <span className="text-title-sm font-title">{call.payAmount}</span>}
          </p>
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
