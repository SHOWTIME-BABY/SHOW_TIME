"use client";

import { useState } from "react";
import { InfoIcon, UserIcon, UserPlusIcon, UsersIcon, type LucideIcon } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { plural } from "@/i18n/app/venue-app";
import { Notice } from "@/components/showtime/notice";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { CountedTextarea } from "@/components/showtime/field";
import { NumberStepper } from "@/components/showtime/number-stepper";
import type { ChipOption } from "@/components/showtime/choice-chips";
import { WhoIsPlaying, nightNeeds, type NightLineup } from "./who-is-playing";
import { fill } from "./format";
import type { ArtistSummary, NewApplication, Tag } from "./types";

type PerformingAs = NewApplication["performing_as"];

type ApplySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  copy: ArtistAppCopy["apply"];
  lang: Locale;
  availabilityId: string;
  venueName: string;
  /** "Tue 15 September · 20:00 · €100 per act", already formatted. */
  line: string;
  artist: ArtistSummary;
  /** The act's backline needs the venue doesn't list. */
  missing: Tag[];
  /** All equipment tags, for who's playing (needs per night). */
  equipment?: ChipOption[];
  /** Equipment tag slugs the venue lists, to say what's missing for the night picked. */
  venueTags?: string[];
  onSubmit: (application: NewApplication) => void;
};

const NOTE_MAX = 500;

// Applying to a Call (Wonder: Artist Apply Sheet; benchmark: Upwork). On a phone it rises from the
// bottom; from md up it sits centred, so it never touches the bottom edge (Mía, 15 Dec 2026: a
// sheet resting on the edge looked stuck when the page behind wouldn't scroll). A sheet, not a page: who's
// coming (the band, solo, or part of the band with a count per instrument), an optional message,
// the equipment the venue doesn't list, and what the venue will see. No uploads: the profile
// does the work.
export function ApplySheet({ open, onOpenChange, copy: t, lang, availabilityId, venueName, line, artist, missing: profileMissing, equipment, venueTags, onSubmit }: ApplySheetProps) {
  // With members (decision 28 Nov 2026), the act ticks who's playing and the night's needs follow.
  const byMember = !!(artist.members?.length && equipment && venueTags);
  const [night, setNight] = useState<NightLineup>(() => ({ coming: artist.members?.map((m) => m.id) ?? [], changes: [] }));
  const needsTonight = byMember ? nightNeeds(artist.members!, artist.bandNeeds ?? [], night) : [];
  const missing: Tag[] = byMember
    ? needsTonight.filter((slug) => !venueTags!.includes(slug)).map((slug) => ({ slug, label: equipment!.find((e) => e.value === slug)?.label ?? slug }))
    : profileMissing;
  const members = artist.lineup.reduce((sum, row) => sum + row.count, 0);
  const [performingAs, setPerformingAs] = useState<PerformingAs>(members > 1 ? "full_band" : "individual");
  const [partial, setPartial] = useState<Record<string, number>>(() => Object.fromEntries(artist.lineup.map((row) => [row.instrument, 0])));
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);

  const coming = Object.values(partial).reduce((sum, n) => sum + n, 0);
  const partialError = byMember ? night.coming.length === 0 : performingAs === "partial" && coming === 0;

  const options: { value: PerformingAs; icon: LucideIcon; title: string; detail: string }[] = [
    ...(members > 1 ? [{ value: "full_band" as const, icon: UsersIcon, title: artist.actName, detail: fill(t.band, { n: members }) }] : []),
    { value: "individual", icon: UserIcon, title: artist.personName, detail: t.solo },
    ...(members > 1 ? [{ value: "partial" as const, icon: UserPlusIcon, title: t.partial, detail: t.partialHint }] : []),
  ];

  function submit() {
    setTried(true);
    if (partialError) return;
    if (byMember) {
      const all = night.coming.length === artist.members!.length;
      onSubmit({
        availability_id: availabilityId,
        performing_as: all ? "full_band" : night.coming.length === 1 ? "individual" : "partial",
        lineup: null,
        note: note.trim() || null,
        members: all ? undefined : night.coming,
        need_changes: night.changes.length ? night.changes : undefined,
      });
      return;
    }
    onSubmit({
      availability_id: availabilityId,
      performing_as: performingAs,
      lineup:
        performingAs === "partial"
          ? artist.lineup.map((row) => ({ instrument: row.instrument, count: partial[row.instrument] ?? 0 })).filter((row) => row.count > 0)
          : performingAs === "individual"
            ? [{ instrument: artist.personInstrument, count: 1 }]
            : null,
      note: note.trim() || null,
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[92dvh] gap-0 overflow-y-auto rounded-t-card md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:max-h-[88dvh] md:w-full md:max-w-xl md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-card md:border">
        <span aria-hidden className="mx-auto mt-2 h-1 w-10 rounded-full bg-secondary md:hidden" />
        <div className="flex flex-col gap-lg p-inset-md md:p-inset-lg">
          <div className="flex flex-col gap-1 pr-10">
            <SheetTitle className="text-title-lg font-title">{fill(t.title, { venue: venueName })}</SheetTitle>
            <SheetDescription className="text-label text-muted-foreground">{line}</SheetDescription>
          </div>

          {byMember ? (
            <WhoIsPlaying copy={t.playing} members={artist.members!} bandNeeds={artist.bandNeeds ?? []} equipment={equipment!} value={night} onChange={setNight} showError={tried} />
          ) : null}
          <fieldset className={cn("flex flex-col gap-sm", byMember && "hidden")}>
            <legend className="mb-sm text-label font-title">{t.performingAs}</legend>
            <RadioGroupPrimitive.Root value={performingAs} onValueChange={(v) => setPerformingAs(v as PerformingAs)} className="grid grid-cols-3 gap-sm">
              {options.map((o) => (
                <RadioGroupPrimitive.Item
                  key={o.value}
                  value={o.value}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-card border p-3 text-left outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    "data-[state=checked]:border-primary data-[state=checked]:bg-primary/8",
                  )}
                >
                  <o.icon aria-hidden className="size-4 text-primary" />
                  <span className="text-body font-title break-words">{o.title}</span>
                  <span className="text-caption text-muted-foreground">{o.detail}</span>
                </RadioGroupPrimitive.Item>
              ))}
            </RadioGroupPrimitive.Root>
          </fieldset>

          {performingAs === "partial" && !byMember ? (
            <fieldset className="flex flex-col gap-sm rounded-card border p-inset-sm">
              <legend className="px-1 text-label font-title">{t.whoComing}</legend>
              <ul className="flex flex-col gap-sm">
                {artist.lineup.map((row) => (
                  <li key={row.instrument} className="flex items-center justify-between gap-md">
                    <span className="text-body">{row.instrument}</span>
                    <NumberStepper
                      value={partial[row.instrument] ?? 0}
                      onChange={(n) => setPartial((p) => ({ ...p, [row.instrument]: n }))}
                      min={0}
                      max={row.count}
                      label={row.instrument}
                      fewerLabel={t.fewer}
                      moreLabel={t.more}
                    />
                  </li>
                ))}
              </ul>
              <p className={cn("text-caption", tried && partialError ? "text-error" : "text-muted-foreground")} role={tried && partialError ? "alert" : undefined}>
                {tried && partialError ? t.pickSomeone : plural(t.people, coming)}
              </p>
            </fieldset>
          ) : null}

          <div className="flex flex-col gap-sm">
            <div className="flex items-baseline justify-between">
              <label htmlFor="apply-note" className="text-label font-title">
                {t.message}
              </label>
              <span className="text-caption text-muted-foreground">{t.optional}</span>
            </div>
            <CountedTextarea id="apply-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={NOTE_MAX} placeholder={t.messagePlaceholder} />
          </div>

          {missing.length ? (
            <Notice tone="warning">{fill(t.missing, { items: new Intl.ListFormat(lang, { type: "conjunction" }).format(missing.map((m) => m.label.toLowerCase())) })}</Notice>
          ) : null}

          <p className="flex gap-2 text-caption text-muted-foreground">
            <InfoIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            {fill(t.shared, { venue: venueName })}
          </p>

          <Button size="lg" onClick={submit} className="w-full">
            {t.send}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
