"use client";

import { useId, useState } from "react";
import { PlusIcon } from "lucide-react";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ChoiceChips, type ChipOption } from "@/components/showtime/choice-chips";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Member } from "@/components/artist-onboarding/member-editor";

export type NightLineup = {
  /** Member ids playing. Everyone by default. */
  coming: string[];
  /** application_need_changes for this night. */
  changes: { slug: string; change: "add" | "remove" }[];
};

type WhoIsPlayingProps = {
  copy: ArtistAppCopy["apply"]["playing"];
  members: Member[];
  bandNeeds: string[];
  equipment: ChipOption[];
  value: NightLineup;
  onChange: (value: NightLineup) => void;
  /** Shown under the list once the act tried to send with nobody ticked. */
  showError?: boolean;
};

/** The night's needs: the band's, those of the members playing, then the night's changes (application_needs()). */
export function nightNeeds(members: Member[], bandNeeds: string[], value: NightLineup) {
  const base = new Set([...bandNeeds, ...members.filter((m) => value.coming.includes(m.id)).flatMap((m) => m.needs)]);
  for (const c of value.changes) {
    if (c.change === "remove") base.delete(c.slug);
    else base.add(c.slug);
  }
  return [...base];
}

// Who plays a given night, and what that night needs (review round 2, 28 Nov 2026): everyone is
// ticked by default, Select all / Deselect all on top; the needs follow the members ticked, and the
// act can untick what it'll bring this time or add something. Apply sheet (and confirming).
export function WhoIsPlaying({ copy: t, members, bandNeeds, equipment, value, onChange, showError }: WhoIsPlayingProps) {
  const [adding, setAdding] = useState(false);
  const id = useId();
  const allOn = value.coming.length === members.length;
  const needs = nightNeeds(members, bandNeeds, value);
  const base = nightNeeds(members, bandNeeds, { ...value, changes: [] });
  const label = (slug: string) => equipment.find((e) => e.value === slug)?.label ?? slug;

  function toggleNeed(slug: string, on: boolean) {
    const others = value.changes.filter((c) => c.slug !== slug);
    const inBase = base.includes(slug);
    // Back to what the members need: no change stored.
    const change = on === inBase ? null : on ? "add" : "remove";
    onChange({ ...value, changes: change ? [...others, { slug, change }] : others });
  }

  return (
    <div className="flex flex-col gap-md">
      {/* Named by its title (a legend must be the fieldset's first child, and the title sits beside Select all). */}
      <fieldset aria-labelledby={`${id}-title`} className="flex flex-col gap-sm">
        <div className="flex items-baseline justify-between gap-sm">
          <span id={`${id}-title`} className="text-label font-title">
            {t.title}
          </span>
          <Button variant="link" size="sm" className="h-auto px-0 text-primary" onClick={() => onChange({ ...value, coming: allOn ? [] : members.map((m) => m.id) })}>
            {allOn ? t.deselectAll : t.selectAll}
          </Button>
        </div>
        <ul className="flex flex-col divide-y rounded-card bg-card">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-sm px-3 py-2.5">
              <Checkbox
                id={`playing-${m.id}`}
                checked={value.coming.includes(m.id)}
                onCheckedChange={(on) => onChange({ ...value, coming: on ? [...value.coming, m.id] : value.coming.filter((id) => id !== m.id) })}
              />
              <label htmlFor={`playing-${m.id}`} className="flex flex-1 cursor-pointer flex-col">
                <span className="text-body">{m.name}</span>
                <span className="text-caption text-muted-foreground">{m.instruments.join(", ")}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className={showError && !value.coming.length ? "text-caption text-error" : "text-caption text-muted-foreground"} role={showError && !value.coming.length ? "alert" : undefined}>
          {showError && !value.coming.length ? t.pickSomeone : t.count.replace("{n}", String(value.coming.length)).replace("{total}", String(members.length))}
        </p>
      </fieldset>

      <div className="flex flex-col gap-sm">
        <div className="flex flex-col gap-0.5">
          <span className="text-label font-title">{t.needs}</span>
          <span className="text-caption text-muted-foreground">{t.needsHint}</span>
        </div>
        {base.length || needs.length ? (
          <ChoiceChips
            type="multiple"
            aria-label={t.needs}
            value={needs}
            onValueChange={(next) => {
              const changed = [...new Set([...needs, ...next])].find((slug) => needs.includes(slug) !== next.includes(slug));
              if (changed) toggleNeed(changed, next.includes(changed));
            }}
            options={[...new Set([...base, ...needs])].map((slug) => ({ value: slug, label: label(slug) }))}
          />
        ) : (
          <p className="text-caption text-muted-foreground">{t.noNeeds}</p>
        )}
        <Popover open={adding} onOpenChange={setAdding}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="w-fit">
              <PlusIcon aria-hidden />
              {t.addNeed}
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label={t.addNeed} align="start" className="max-h-72 w-80 overflow-y-auto">
            <ChoiceChips
              type="multiple"
              aria-label={t.addNeed}
              value={needs}
              onValueChange={(next) => {
                const added = next.find((slug) => !needs.includes(slug));
                if (added) toggleNeed(added, true);
                setAdding(false);
              }}
              options={equipment.filter((e) => !needs.includes(e.value))}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
