"use client";

import { useState } from "react";
import { PhotosStep } from "@/components/venue-onboarding/photos-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

// Dev-only stand-in for uploading: shows what the step would send.
export function PhotosPreview({ copy, backHref }: { copy: VenueOnboardingCopy; backHref: string }) {
  const [sent, setSent] = useState<string | null>(null);

  return (
    <>
      <PhotosStep
        copy={copy}
        backHref={backHref}
        // Two of the website's own photos stand in for a venue's.
        defaultPhotos={[
          { id: "sample-1", src: "/photos/bass-in-the-haze.jpg" },
          { id: "sample-2", src: "/photos/at-the-mic.jpg" },
        ]}
        onContinue={(photos) =>
          setSent(photos.map((photo, i) => `${i + 1}. ${photo.file ? `upload ${photo.file.name}` : photo.src}`).join("\n"))
        }
      />
      {sent && (
        <pre className="overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">
          {`Would save, in order (dev):\n${sent}`}
        </pre>
      )}
    </>
  );
}
