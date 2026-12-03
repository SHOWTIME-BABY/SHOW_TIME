"use client";

import Link from "next/link";
import { CheckIcon, CircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { summarizeGear, type GearItem } from "@/components/showtime/gear-details-sheet";
import { VenuePreview } from "@/components/showtime/venue-preview";
import { format, type VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { StepActions } from "./step-actions";

export type ReviewData = {
  name: string;
  venueTypeLabel?: string;
  city?: string;
  capacity?: number;
  /** The capacity range, already worded ("50–100 capacity"); shown instead of the number. */
  capacityLabel?: string;
  description?: string;
  /** Photos in order; the first is the cover. */
  photos: { src: string }[];
  /** Ticked equipment, in list order, already translated. */
  ticked: { id: string; label: string }[];
  /** Optional details per ticked tag. */
  gear: Record<string, GearItem[]>;
};

type ReviewStepProps = {
  copy: VenueOnboardingCopy;
  venue: ReviewData;
  /** Where to change each part: Basics, Photos, Your stage. */
  editHrefs: { basics: string; photos: string; stage: string };
  onPublish: () => void;
};

// Step 4 of the venue onboarding (Wonder: Venue Onboarding Review): what's filled in, what's
// still optional, and the profile as artists will see it, then publish and post a first Call.
export function ReviewStep({ copy, venue, editHrefs, onPublish }: ReviewStepProps) {
  const t = copy.review;
  const details = [
    venue.venueTypeLabel,
    venue.city,
    venue.capacityLabel ?? (venue.capacity ? format(t.capacity, { n: venue.capacity }) : undefined),
  ]
    .filter(Boolean)
    .join(" · ");
  const withModels = venue.ticked.filter((item) => venue.gear[item.id]?.length).length;

  const rows = [
    { done: true, text: [venue.name, details].filter(Boolean).join(" · "), href: editHrefs.basics },
    {
      done: venue.photos.length > 0,
      text:
        venue.photos.length === 0
          ? t.photosNone
          : venue.photos.length === 1
            ? t.photosOne
            : format(t.photos, { n: venue.photos.length }),
      href: editHrefs.photos,
    },
    {
      done: venue.ticked.length > 0,
      text: venue.ticked.length === 0 ? t.stageNone : format(t.stage, { n: venue.ticked.length, m: withModels }),
      href: editHrefs.stage,
    },
    // Links (website, Instagram) aren't asked during setup: they're added from the profile.
    { done: false, text: t.links },
  ];

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-sm">
        <h1 className="text-title-lg font-title">{t.title}</h1>
        <p className="text-body text-muted-foreground">{t.intro}</p>
      </div>

      <ul aria-label={t.summaryLabel} className="flex flex-col gap-sm rounded-card bg-card p-inset-lg">
        {rows.map((row) => (
          <li key={row.text} className="flex items-start justify-between gap-md text-label">
            <span className="flex items-start gap-sm">
              {row.done ? (
                <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
              ) : (
                <CircleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              )}
              <span className={row.done ? undefined : "text-muted-foreground"}>{row.text}</span>
            </span>
            {row.href && (
              <Link
                href={row.href}
                aria-label={`${t.edit}: ${row.text}`}
                className="shrink-0 text-caption text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                {t.edit}
              </Link>
            )}
          </li>
        ))}
      </ul>

      {/* Below xl the preview sits here, before Publish; from xl the page shows it beside the step (OnboardingShell aside). */}
      <div className="mx-auto w-full max-w-80 xl:hidden">
        <ReviewPreview copy={copy} venue={venue} details={details} />
      </div>

      {/* The note sits above the button, so Publish lines up with Continue on the other steps. */}
      <StepActions className="flex flex-col items-center gap-sm">
        <p className="text-center text-caption text-muted-foreground">{t.publishNote}</p>
        <Button size="lg" className="w-full" onClick={onPublish}>
          {t.publish}
        </Button>
      </StepActions>
    </div>
  );
}

/** The phone preview beside the step (pass it as OnboardingShell's `aside`). */
export function ReviewPreview({ copy, venue, details }: { copy: VenueOnboardingCopy; venue: ReviewData; details?: string }) {
  const t = copy.review;
  const line =
    details ??
    [venue.venueTypeLabel, venue.city, venue.capacityLabel ?? (venue.capacity ? format(t.capacity, { n: venue.capacity }) : undefined)].filter(Boolean).join(" · ");

  return (
    <VenuePreview
      venue={{
        name: venue.name,
        details: line,
        description: venue.description,
        coverSrc: venue.photos[0]?.src,
        onStage: venue.ticked.map((item) => summarizeGear(venue.gear[item.id] ?? []) ?? item.label),
      }}
      copy={{ label: t.preview, onStage: t.onStage, more: t.more, noPhoto: t.noPhoto }}
    />
  );
}
