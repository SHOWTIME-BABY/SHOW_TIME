"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type NumberStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Names the control ("Acts wanted"); the buttons read "<label>: one fewer / one more". */
  label: string;
  fewerLabel: string;
  moreLabel: string;
};

// A small count with − and + (Wonder: "Acts wanted" in Post a Call, the lineup rows in artist
// onboarding). For counts a person adjusts by one or two, not for typing a number.
export function NumberStepper({ value, onChange, min = 0, max = 99, label, fewerLabel, moreLabel }: NumberStepperProps) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-md">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="rounded-full"
        aria-label={`${label}: ${fewerLabel}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <MinusIcon />
      </Button>
      <span aria-live="polite" className="min-w-6 text-center text-title-sm font-title tabular-nums">
        {value}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="rounded-full"
        aria-label={`${label}: ${moreLabel}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
