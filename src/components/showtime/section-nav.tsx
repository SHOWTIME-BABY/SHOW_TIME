"use client";

import { CheckIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type SectionNavItem = {
  value: string;
  title: string;
  /** What's there now ("6 photos", "250 · Paris 12e"), or what's missing when empty. */
  summary: string;
  done: boolean;
  /** Changed but not saved yet (editors with a Save button): a pink dot after the title. */
  unsaved?: boolean;
};

type SectionNavProps = {
  items: SectionNavItem[];
  "aria-label": string;
  /** Read after a done section's title: "complete". */
  doneLabel: string;
  /** Read after a section with unsaved changes: "unsaved changes". Needed when any item is unsaved. */
  unsavedLabel?: string;
  className?: string;
};

/**
 * A section's summary that says what's there, then what's missing ("MMT · Paris · add a bio"),
 * so an unticked section never looks complete. `empty` when nothing is there yet.
 */
export function sectionSummary(present: (string | null | undefined)[], missing: string[], copy: { empty: string; add: string; and: string }) {
  const there = present.filter(Boolean) as string[];
  if (!there.length) return copy.empty;
  if (!missing.length) return there.join(" · ");
  const items = missing.length > 1 ? `${missing.slice(0, -1).join(", ")} ${copy.and} ${missing.at(-1)}` : missing[0];
  return [...there, copy.add.replace("{items}", items)].join(" · ");
}

// The sections of a profile editor (Wonder: Venue Desktop Profile Edit; benchmark venues.md §1:
// Airtasker's step list on the left). Unlike StepList (a setup done in order), sections are
// visited in any order and each says whether it's complete. Vertical Radix tabs: use inside
// TabsPrimitive.Root orientation="vertical", with one TabsPrimitive.Content per section.
export function SectionNav({ items, doneLabel, unsavedLabel, className, ...props }: SectionNavProps) {
  return (
    <TabsPrimitive.List aria-label={props["aria-label"]} className={cn("flex flex-col gap-1", className)}>
      {items.map((item) => (
        <TabsPrimitive.Trigger
          key={item.value}
          value={item.value}
          className={cn(
            "flex items-start gap-sm rounded-card px-3 py-2.5 text-left outline-none",
            "hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=active]:bg-secondary",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
              item.done ? "bg-primary text-primary-foreground" : "border border-dashed border-muted-foreground",
            )}
          >
            {item.done ? <CheckIcon className="size-3.5" /> : null}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="flex items-center gap-xs text-body font-title">
              {item.title}
              {item.done ? <span className="sr-only">, {doneLabel}</span> : null}
              {item.unsaved ? (
                <>
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
                  <span className="sr-only">, {unsavedLabel}</span>
                </>
              ) : null}
            </span>
            <span className="truncate text-caption text-muted-foreground">{item.summary}</span>
          </span>
        </TabsPrimitive.Trigger>
      ))}
    </TabsPrimitive.List>
  );
}
