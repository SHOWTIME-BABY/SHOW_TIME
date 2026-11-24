"use client";

import { useState } from "react";
import type { EquipmentGroup } from "@/components/showtime/equipment-checklist";
import { summarizeGear, type GearItem, type GearModelOption } from "@/components/showtime/gear-details-sheet";
import { StageStep } from "@/components/venue-onboarding/stage-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

type Props = { copy: VenueOnboardingCopy; groups: EquipmentGroup[]; models: Record<string, GearModelOption[]>; backHref: string };

// Dev-only stand-in for saving: shows what the step would send.
export function StagePreview({ copy, groups, models, backHref }: Props) {
  const [sent, setSent] = useState<{ ticked: string[]; gear: Record<string, GearItem[]> } | null>(null);

  return (
    <>
      <StageStep
        copy={copy}
        groups={groups}
        models={models}
        backHref={backHref}
        defaultValue={["main-pa-speakers", "mixing-console", "vocal-mic-dynamic", "guitar-combo-amp", "full-drum-kit"]}
        onContinue={setSent}
      />
      {sent && (
        <pre className="overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">
          {`Would save (dev)\nvenue_equipment: ${sent.ticked.join(", ") || "nothing ticked"}\nvenue_gear: ${
            Object.entries(sent.gear)
              .map(([tag, items]) => `${tag} → ${summarizeGear(items) ?? "none"}`)
              .join("; ") || "no details"
          }`}
        </pre>
      )}
    </>
  );
}
