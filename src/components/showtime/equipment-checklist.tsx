"use client";

import { Checkbox } from "@/components/ui/checkbox";

export type EquipmentGroup = { id: string; label: string; items: { id: string; label: string }[] };

type EquipmentChecklistProps = {
  /** Categories in display order, each with its tags (equipment_tags, already translated). */
  groups: EquipmentGroup[];
  /** Ticked tag ids (slugs). */
  value: string[];
  onChange: (value: string[]) => void;
  /** Optional details under ticked items: when set, each ticked item gets a link that calls it. */
  onEditDetails?: (id: string) => void;
  /** Summary per item once details exist ("Shure SM58 ×6"); otherwise the link reads `addDetailsLabel`. */
  detailSummaries?: Record<string, string | undefined>;
  addDetailsLabel?: string;
};

// What a venue has, ticked from Showtime's fixed list, grouped by category
// (Wonder: Venue Desktop Profile Edit, "What's on your stage"; benchmark: Zillow's grouped checkboxes).
// Quicker to review than to search, and it keeps venues and artists on the same vocabulary.
export function EquipmentChecklist({ groups, value, onChange, onEditDetails, detailSummaries, addDetailsLabel }: EquipmentChecklistProps) {
  const ticked = new Set(value);

  function toggle(id: string, on: boolean) {
    const next = new Set(ticked);
    if (on) next.add(id);
    else next.delete(id);
    // Keep the list's order, so saves are stable.
    onChange(groups.flatMap((group) => group.items.map((item) => item.id)).filter((item) => next.has(item)));
  }

  return (
    <div className="grid gap-x-lg gap-y-md sm:grid-cols-2">
      {groups.map((group) => (
        <fieldset key={group.id} className="flex min-w-0 flex-col gap-xs">
          <legend className="mb-xs text-label font-title">{group.label}</legend>
          {group.items.map((item) => {
            const id = `equipment-${item.id}`;
            const summary = detailSummaries?.[item.id];
            return (
              <div key={item.id} className="flex flex-col">
                <div className="flex items-center gap-2.5 py-1">
                  <Checkbox id={id} checked={ticked.has(item.id)} onCheckedChange={(on) => toggle(item.id, on === true)} />
                  <label
                    htmlFor={id}
                    className="cursor-pointer text-label text-muted-foreground peer-data-[state=checked]:text-foreground"
                  >
                    {item.label}
                  </label>
                </div>
                {onEditDetails && ticked.has(item.id) && (
                  // Indented under the label: checkbox (16px) + gap (10px).
                  <button
                    type="button"
                    data-set={!!summary}
                    aria-label={summary ? `${item.label}: ${summary}` : `${item.label}: ${addDetailsLabel}`}
                    onClick={() => onEditDetails(item.id)}
                    className="w-fit cursor-pointer pl-6.5 text-left text-caption font-title text-muted-foreground underline-offset-2 hover:text-foreground hover:underline data-[set=true]:text-primary data-[set=true]:underline"
                  >
                    {summary ?? addDetailsLabel}
                  </button>
                )}
              </div>
            );
          })}
        </fieldset>
      ))}
    </div>
  );
}
