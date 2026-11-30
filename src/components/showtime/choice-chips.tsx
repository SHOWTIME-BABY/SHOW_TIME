"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type ChipOption = {
  value: string;
  label: string;
  /** Not possible right now (a deadline too close to the night): dimmed and skipped by the keyboard. */
  disabled?: boolean;
};

const chip =
  "inline-flex h-9 shrink-0 items-center rounded-full border border-border px-4 text-label whitespace-nowrap text-foreground transition-colors outline-none " +
  "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 " +
  "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:font-title data-[state=on]:text-primary-foreground";

const tile =
  "flex min-h-14 items-center justify-center rounded-card border border-transparent bg-card px-2 py-3 text-center text-label text-foreground transition-colors outline-none " +
  "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 " +
  "data-[state=on]:bg-primary data-[state=on]:font-title data-[state=on]:text-primary-foreground";

type CommonProps = {
  options: ChipOption[];
  /** pill (default): a wrapping row. tile: a 3-column grid of larger tiles (artist onboarding genres). */
  variant?: "pill" | "tile";
  /** Names the group for screen readers when no visible legend does (inside a Field group, it's optional). */
  "aria-label"?: string;
  className?: string;
};

type SingleProps = CommonProps & {
  type: "single";
  value: string;
  onValueChange: (value: string) => void;
};

type MultipleProps = CommonProps & {
  type: "multiple";
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Most chips that can be on at once ("pick 1 to 5"). The others are disabled once it's reached. */
  max?: number;
};

// Pill-shaped choices: venue type (one), genres (several). Arrow keys move between chips.
// Single choice can be cleared by pressing the chosen chip again, so use it for optional fields.
export function ChoiceChips(props: SingleProps | MultipleProps) {
  const { options, className, variant = "pill" } = props;
  const full = props.type === "multiple" && props.max !== undefined && props.value.length >= props.max;
  const isOn = (value: string) => (props.type === "single" ? props.value === value : props.value.includes(value));

  const items = options.map((option) => (
    <ToggleGroupPrimitive.Item
      key={option.value}
      value={option.value}
      disabled={option.disabled || (full && !isOn(option.value))}
      className={variant === "tile" ? tile : chip}
    >
      {option.label}
    </ToggleGroupPrimitive.Item>
  ));

  const rootClass = cn(variant === "tile" ? "grid grid-cols-3 gap-2" : "flex flex-wrap gap-sm", className);

  return props.type === "single" ? (
    <ToggleGroupPrimitive.Root
      type="single"
      value={props.value}
      onValueChange={props.onValueChange}
      aria-label={props["aria-label"]}
      className={rootClass}
    >
      {items}
    </ToggleGroupPrimitive.Root>
  ) : (
    <ToggleGroupPrimitive.Root
      type="multiple"
      value={props.value}
      onValueChange={props.onValueChange}
      aria-label={props["aria-label"]}
      className={rootClass}
    >
      {items}
    </ToggleGroupPrimitive.Root>
  );
}
