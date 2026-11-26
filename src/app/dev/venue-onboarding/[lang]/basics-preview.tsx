"use client";

import { useRouter } from "next/navigation";
import { BasicsStep } from "@/components/venue-onboarding/basics-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

// Dev-only stand-in for saving: nothing is stored yet (no sign-in), Continue goes to the next step.
export function BasicsPreview({ copy, nextHref }: { copy: VenueOnboardingCopy; nextHref: string }) {
  const router = useRouter();

  return (
    <BasicsStep
      copy={copy}
      // What the waitlist signup gives us: venue name and type (docs/context.md, 23 Nov 2026).
      defaultValues={{ name: "La Dame de Canton", venueType: "bar" }}
      onContinue={() => router.push(nextHref)}
    />
  );
}
