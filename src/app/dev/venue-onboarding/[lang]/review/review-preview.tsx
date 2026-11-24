"use client";

import { useState } from "react";
import { ReviewStep, type ReviewData } from "@/components/venue-onboarding/review-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

type Props = { copy: VenueOnboardingCopy; venue: ReviewData; editHrefs: { basics: string; photos: string; stage: string } };

// Dev-only stand-in: Post a Call isn't built yet, so Publish just says what would happen.
export function ReviewPreviewStep({ copy, venue, editHrefs }: Props) {
  const [published, setPublished] = useState(false);

  return (
    <>
      <ReviewStep copy={copy} venue={venue} editHrefs={editHrefs} onPublish={() => setPublished(true)} />
      {published && (
        <p role="status" className="rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">
          Would publish the profile and open Post a Call (dev; not built yet).
        </p>
      )}
    </>
  );
}
