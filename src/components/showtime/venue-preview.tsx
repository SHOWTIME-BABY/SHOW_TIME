// A venue's profile as artists see it on a phone, in short: cover photo, name, the details line,
// the description, and what's on stage (Wonder: Venue Onboarding Review, right column).

export type VenuePreviewData = {
  name: string;
  /** Already joined and translated: "Bar · Paris 12e · 250 capacity". */
  details: string;
  description?: string;
  coverSrc?: string;
  /** One line per ticked item, the exact model when given: "Shure SM58 ×6", "Full drum kit". */
  onStage: string[];
};

type VenuePreviewProps = {
  venue: VenuePreviewData;
  copy: { label: string; onStage: string; more: string; noPhoto: string };
  /** How many on-stage lines to show before "+N more". */
  maxOnStage?: number;
};

export function VenuePreview({ venue, copy, maxOnStage = 5 }: VenuePreviewProps) {
  const shown = venue.onStage.slice(0, maxOnStage);
  const hidden = venue.onStage.length - shown.length;

  return (
    <figure aria-label={copy.label} className="overflow-hidden rounded-card border-4 border-secondary bg-background">
      {venue.coverSrc ? (
        // Local previews can be blob: URLs, which next/image can't optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={venue.coverSrc} alt="" className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className="flex aspect-[16/10] w-full items-center justify-center bg-secondary text-caption text-muted-foreground">
          {copy.noPhoto}
        </div>
      )}
      <figcaption className="flex flex-col gap-sm p-inset-md">
        <p className="text-title-sm font-title">{venue.name}</p>
        <p className="text-caption text-muted-foreground">{venue.details}</p>
        {venue.description && <p className="text-label">{venue.description}</p>}
        {shown.length > 0 && (
          <div className="mt-sm flex flex-col gap-xs text-caption">
            <p className="text-muted-foreground">{copy.onStage}</p>
            <ul className="flex flex-col gap-xs">
              {shown.map((line) => (
                <li key={line}>{line}</li>
              ))}
              {hidden > 0 && <li className="text-muted-foreground">{copy.more.replace("{n}", String(hidden))}</li>}
            </ul>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
