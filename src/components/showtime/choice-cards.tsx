"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type ChoiceCard = { value: string; title: string; description: string };

type ChoiceCardsProps = {
  options: ChoiceCard[];
  value: string;
  onValueChange: (value: string) => void;
  "aria-label": string;
  className?: string;
};

// A few big options to pick one from, each with a line on what it means (Wonder: Onboarding Role
// Choice, "I play" / "I book"). A radio group: arrow keys move, the choice is announced.
export function ChoiceCards({ options, value, onValueChange, className, ...props }: ChoiceCardsProps) {
  return (
    <RadioGroupPrimitive.Root value={value} onValueChange={onValueChange} aria-label={props["aria-label"]} className={cn("flex flex-col gap-sm", className)}>
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          className={cn(
            "group flex items-start justify-between gap-md rounded-card border p-inset-md text-left outline-none",
            "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:border-primary data-[state=checked]:bg-card",
          )}
        >
          <span className="flex flex-col gap-1">
            <span className="text-title-sm font-title">{option.title}</span>
            <span className="text-body text-muted-foreground">{option.description}</span>
          </span>
          <span aria-hidden className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground group-data-[state=checked]:border-primary">
            <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-primary" />
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
