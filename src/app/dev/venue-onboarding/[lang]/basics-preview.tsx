"use client";

import { useState } from "react";
import { BasicsStep, type BasicsValues } from "@/components/venue-onboarding/basics-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

// Dev-only stand-in for saving: shows what the step would send.
export function BasicsPreview({ copy }: { copy: VenueOnboardingCopy }) {
  const [sent, setSent] = useState<BasicsValues | null>(null);

  return (
    <>
      <BasicsStep
        copy={copy}
        // What the waitlist signup gives us: venue name and type (docs/context.md, 23 Nov 2026).
        defaultValues={{ name: "Supersonic", venueType: "bar" }}
        onContinue={setSent}
      />
      {sent && (
        <pre className="overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">
          {`Would save (dev):\n${JSON.stringify(sent, null, 2)}`}
        </pre>
      )}
    </>
  );
}
