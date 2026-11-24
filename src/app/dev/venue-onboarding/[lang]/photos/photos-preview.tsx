"use client";

import { useRouter } from "next/navigation";
import { PhotosStep } from "@/components/venue-onboarding/photos-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

// Dev-only stand-in for uploading: nothing is stored yet (no sign-in), Continue goes to the next step.
export function PhotosPreview({ copy, backHref, nextHref }: { copy: VenueOnboardingCopy; backHref: string; nextHref: string }) {
  const router = useRouter();

  return (
    <PhotosStep
      copy={copy}
      backHref={backHref}
      // Two of the website's own photos stand in for a venue's.
      defaultPhotos={[
        { id: "sample-1", src: "/photos/bass-in-the-haze.jpg" },
        { id: "sample-2", src: "/photos/at-the-mic.jpg" },
      ]}
      onContinue={() => router.push(nextHref)}
    />
  );
}
