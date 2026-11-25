import { SparklesIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ApplicantRowData = {
  name: string;
  photoSrc?: string;
  /** Genre · members, already translated: "Indie rock · 4 members". */
  meta: string;
  /** How long ago they applied, short: "2 h", "3 d". */
  ago: string;
  /** The venue hasn't opened this application yet. */
  unseen?: boolean;
  /** Artist on the bill who recommended them, already in a sentence: "Recommended by Les Marées". */
  recommendedBy?: string;
};

type ApplicantRowProps = {
  applicant: ApplicantRowData;
  selected?: boolean;
  /** Screen-reader word for the unseen dot: "new". */
  unseenLabel: string;
  onSelect: () => void;
  className?: string;
};

// One applicant in a Call's list (Wonder: Applicant Row): photo, name with a dot while unseen,
// genre and size, "recommended by" when another act on the bill suggested them, and when they
// applied. Pressing it shows their application beside the list.
export function ApplicantRow({ applicant, selected, unseenLabel, onSelect, className }: ApplicantRowProps) {
  const initials = applicant.name
    .split(/\s+/)
    .filter((word) => /\p{L}/u.test(word[0] ?? ""))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "flex w-full items-center gap-sm rounded-card border border-transparent p-3 text-left transition-colors outline-none",
        "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-[current=true]:border-border aria-[current=true]:bg-card",
        className,
      )}
    >
      {applicant.photoSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={applicant.photoSrc} alt="" className="size-11 shrink-0 rounded-sm object-cover" />
      ) : (
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-secondary text-label font-title text-muted-foreground">
          {initials}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="truncate text-label font-title">{applicant.name}</span>
          {applicant.unseen ? (
            <span className="size-1.5 shrink-0 rounded-full bg-primary">
              <span className="sr-only">({unseenLabel})</span>
            </span>
          ) : null}
        </span>
        <span className="truncate text-caption text-muted-foreground">{applicant.meta}</span>
        {applicant.recommendedBy ? (
          <span className="flex items-start gap-1 text-caption font-title text-primary">
            <SparklesIcon aria-hidden className="mt-0.5 size-3 shrink-0" />
            {applicant.recommendedBy}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 self-center text-caption whitespace-nowrap text-muted-foreground">{applicant.ago}</span>
    </button>
  );
}
