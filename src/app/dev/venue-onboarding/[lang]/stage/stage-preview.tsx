"use client";

import { useRouter } from "next/navigation";
import type { EquipmentGroup } from "@/components/showtime/equipment-checklist";
import type { GearModelOption } from "@/components/showtime/gear-details-sheet";
import { StageStep } from "@/components/venue-onboarding/stage-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

type Props = { copy: VenueOnboardingCopy; groups: EquipmentGroup[]; models: Record<string, GearModelOption[]>; backHref: string; nextHref: string };

// Dev-only stand-in for saving: nothing is stored yet (no sign-in), Continue goes to the next step.
export function StagePreview({ copy, groups, models, backHref, nextHref }: Props) {
  const router = useRouter();

  return (
    <StageStep
      copy={copy}
      groups={groups}
      models={models}
      backHref={backHref}
      defaultValue={["main-pa-speakers", "mixing-console", "vocal-mic-dynamic", "guitar-combo-amp", "full-drum-kit"]}
      onContinue={() => router.push(nextHref)}
    />
  );
}
