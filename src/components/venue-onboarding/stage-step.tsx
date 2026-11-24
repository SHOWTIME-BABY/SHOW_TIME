"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EquipmentChecklist, type EquipmentGroup } from "@/components/showtime/equipment-checklist";
import { GearDetailsSheet, summarizeGear, type GearItem, type GearModelOption } from "@/components/showtime/gear-details-sheet";
import { format, type VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { StepActions } from "./step-actions";

type StageStepProps = {
  copy: VenueOnboardingCopy;
  groups: EquipmentGroup[];
  /** Showtime's model list per tag slug (gear_models). */
  models: Record<string, GearModelOption[]>;
  defaultValue?: string[];
  defaultGear?: Record<string, GearItem[]>;
  backHref: string;
  /** Ticked tag slugs in list order, and the optional details per ticked tag. */
  onContinue: (result: { ticked: string[]; gear: Record<string, GearItem[]> }) => void;
};

// Step 3 of the venue onboarding: the equipment ticks from the profile editor
// (Wonder: Venue Desktop Profile Edit, "What's on your stage"). Optional, like photos;
// exact models are offered under each ticked item but never required (Mía, 24 Nov 2026).
export function StageStep({ copy, groups, models, defaultValue = [], defaultGear = {}, backHref, onContinue }: StageStepProps) {
  const t = copy.stage;
  const [ticked, setTicked] = useState(defaultValue);
  const [gear, setGear] = useState(defaultGear);
  const [editing, setEditing] = useState<string | null>(null);
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const editingGroup = groups.find((group) => group.items.some((item) => item.id === editing));
  const editingItem = editingGroup?.items.find((item) => item.id === editing);

  function changeTicked(next: string[]) {
    // Unticking an item drops its details, as the database does (venue_gear cascades).
    setGear((current) => Object.fromEntries(Object.entries(current).filter(([id]) => next.includes(id))));
    setTicked(next);
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-sm">
        <div className="flex items-baseline justify-between gap-md">
          <h1 className="text-title-lg font-title">{t.title}</h1>
          <p aria-live="polite" className="shrink-0 text-label text-muted-foreground">
            {format(t.count, { n: ticked.length, total })}
          </p>
        </div>
        <p className="text-body text-muted-foreground">{t.intro}</p>
        <p className="text-label text-muted-foreground">{t.modelsLater}</p>
      </div>

      <EquipmentChecklist
        groups={groups}
        value={ticked}
        onChange={changeTicked}
        onEditDetails={setEditing}
        detailSummaries={Object.fromEntries(Object.entries(gear).map(([id, items]) => [id, summarizeGear(items)]))}
        addDetailsLabel={t.addModel}
      />

      {editingGroup && editingItem && (
        <GearDetailsSheet
          open
          onOpenChange={(open) => !open && setEditing(null)}
          item={{ id: editingItem.id, label: editingItem.label, categoryLabel: editingGroup.label }}
          models={models[editingItem.id] ?? []}
          value={gear[editingItem.id] ?? []}
          onChange={(items) => setGear((current) => ({ ...current, [editingItem.id]: items }))}
          copy={t.gear}
        />
      )}

      <StepActions className="flex items-center justify-between gap-sm">
        <Button asChild variant="ghost" size="lg">
          <Link href={backHref}>{t.back}</Link>
        </Button>
        <Button size="lg" onClick={() => onContinue({ ticked, gear })}>
          {t.next}
        </Button>
      </StepActions>
    </div>
  );
}
