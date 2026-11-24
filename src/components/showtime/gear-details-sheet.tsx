"use client";

import { useState } from "react";
import { CameraIcon, MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/components/showtime/photo-grid";

/** One physical item under a ticked tag (venue_gear): the model, how many, a note, a photo. */
export type GearItem = {
  id: string;
  /** gear_models.id when picked from the list; empty for a model typed as written (saved as a suggestion). */
  modelId?: number;
  brand: string;
  model: string;
  quantity: number;
  note: string;
  photo?: { src: string; file?: File };
};

export type GearModelOption = { id: number; brand: string; model: string };

export type GearDetailsCopy = {
  intro: string;
  whichModel: string;
  searchPlaceholder: string;
  /** "{query}" = what the venue typed. */
  notListed: string;
  noMatch: string;
  /** "{item}" = the tag's label. */
  addAnother: string;
  quantity: string;
  fewer: string;
  more: string;
  note: string;
  notePlaceholder: string;
  addPhoto: string;
  removePhoto: string;
  photoProblem: string;
  remove: string;
  saved: string;
  later: string;
  done: string;
};

type GearDetailsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The ticked tag the details belong to. */
  item: { id: string; label: string; categoryLabel: string };
  /** Showtime's list for this tag (gear_models). */
  models: GearModelOption[];
  value: GearItem[];
  onChange: (items: GearItem[]) => void;
  copy: GearDetailsCopy;
};

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
const QUANTITY_MAX = 50; // venue_gear.quantity check

/** "Guitar combo amp" → "guitar combo amp" inside a sentence; acronyms ("DI box") stay as they are. */
const inSentence = (label: string) => (/^[A-Z][a-z]/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label);

/** "Shure SM58 ×6", or "Shure SM58 ×6 +1" when there are several items. Empty when nothing is entered. */
export function summarizeGear(items: GearItem[]) {
  if (!items.length) return undefined;
  const [first] = items;
  const name = `${first.brand} ${first.model}`.trim() + (first.quantity > 1 ? ` ×${first.quantity}` : "");
  return items.length > 1 ? `${name} +${items.length - 1}` : name;
}

// The optional details under a ticked piece of equipment (Wonder: Gear Detail Panel).
// Everything saves as the venue types; "Add details later" and Done both just close, so
// leaving half-way never loses anything and never blocks the setup.
export function GearDetailsSheet({ open, onOpenChange, item, models, value, onChange, copy }: GearDetailsSheetProps) {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [photoError, setPhotoError] = useState("");
  const showSearch = searching || value.length === 0;
  const typed = query.trim();
  const exact = models.some((m) => `${m.brand} ${m.model}`.toLowerCase() === typed.toLowerCase());
  // Our own matching (every word typed appears in "brand model"), in the list's order, so
  // "Not listed? Add …" always stays last, as in the Wonder panel.
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = models.filter((m) => words.every((word) => `${m.brand} ${m.model}`.toLowerCase().includes(word)));

  const update = (id: string, change: Partial<GearItem>) =>
    onChange(value.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)));

  function add(entry: Omit<GearItem, "id" | "quantity" | "note">) {
    onChange([...value, { id: crypto.randomUUID(), quantity: 1, note: "", ...entry }]);
    setQuery("");
    setSearching(false);
  }

  function addTyped() {
    // Typed as written: the first word is taken as the brand. The team reviews suggestions
    // before they join the list (gear_models.status = 'suggested').
    const [brand, ...rest] = typed.split(/\s+/);
    add({ brand, model: rest.join(" ") || brand });
  }

  function addPhoto(id: string, file: File | undefined) {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type) || file.size > PHOTO_MAX_BYTES) {
      setPhotoError(fill(copy.photoProblem, { name: file.name }));
      return;
    }
    setPhotoError("");
    update(id, { photo: { src: URL.createObjectURL(file), file } });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b p-inset-lg">
          <p className="text-caption font-title text-muted-foreground uppercase">{item.categoryLabel}</p>
          <SheetTitle className="text-title-sm font-title">{item.label}</SheetTitle>
          <SheetDescription className="text-label">{copy.intro}</SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-md overflow-y-auto p-inset-lg">
          {value.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-sm rounded-card border p-inset-md">
              <div className="flex items-start gap-md">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-caption text-muted-foreground">{entry.brand}</span>
                  <span className="text-body font-title">{entry.model}</span>
                </div>
                <div className="flex shrink-0 items-center gap-xs rounded-md border px-1" role="group" aria-label={copy.quantity}>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={copy.fewer}
                    disabled={entry.quantity <= 1}
                    onClick={() => update(entry.id, { quantity: entry.quantity - 1 })}
                  >
                    <MinusIcon />
                  </Button>
                  <span aria-live="polite" className="min-w-6 text-center text-label font-title">
                    ×{entry.quantity}
                  </span>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={copy.more}
                    disabled={entry.quantity >= QUANTITY_MAX}
                    onClick={() => update(entry.id, { quantity: entry.quantity + 1 })}
                  >
                    <PlusIcon />
                  </Button>
                </div>
              </div>

              <label className="sr-only" htmlFor={`${entry.id}-note`}>
                {copy.note}
              </label>
              <Textarea
                id={`${entry.id}-note`}
                maxLength={300}
                value={entry.note}
                placeholder={copy.notePlaceholder}
                onChange={(event) => update(entry.id, { note: event.target.value })}
                className="min-h-12 text-label"
              />

              <div className="flex items-center justify-between gap-sm">
                {entry.photo ? (
                  <div className="flex items-center gap-sm">
                    {/* Local preview (blob: URL) until it's uploaded. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={entry.photo.src} alt="" className="size-12 rounded-md object-cover" />
                    <Button variant="link" size="sm" className="px-0" onClick={() => {
                        if (entry.photo?.file) URL.revokeObjectURL(entry.photo.src);
                        update(entry.id, { photo: undefined });
                      }}>
                      {copy.removePhoto}
                    </Button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center gap-xs text-label text-muted-foreground hover:text-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
                    <CameraIcon aria-hidden className="size-4" />
                    {copy.addPhoto}
                    <input
                      type="file"
                      accept={PHOTO_TYPES.join(",")}
                      className="sr-only"
                      onChange={(event) => {
                        addPhoto(entry.id, event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />
                  </label>
                )}
                <Button variant="link" size="sm" className="px-0 text-muted-foreground" onClick={() => onChange(value.filter((e) => e.id !== entry.id))}>
                  {copy.remove}
                </Button>
              </div>
            </div>
          ))}
          {photoError && (
            <p role="alert" className="text-caption text-error">
              {photoError}
            </p>
          )}

          {showSearch ? (
            <div className="flex flex-col gap-sm rounded-card border border-primary p-inset-md">
              <p className="text-label font-title">{copy.whichModel}</p>
              {/* cmdk names its input from `label` (it overrides aria-label on the input). */}
              <Command label={copy.whichModel} shouldFilter={false} className="rounded-md border bg-background">
                <CommandInput value={query} onValueChange={setQuery} placeholder={copy.searchPlaceholder} autoFocus />
                <CommandList className="max-h-60">
                  {!matches.length && !typed && <CommandEmpty>{copy.noMatch}</CommandEmpty>}
                  <CommandGroup>
                    {matches.map((m) => (
                      <CommandItem key={m.id} value={`${m.brand} ${m.model}`} onSelect={() => add({ modelId: m.id, brand: m.brand, model: m.model })}>
                        <span className="font-title">{m.brand}</span> {m.model}
                      </CommandItem>
                    ))}
                    {typed && !exact && (
                      <CommandItem value={`${typed} add as written`} onSelect={addTyped}>
                        <PlusIcon aria-hidden className="text-primary" />
                        {fill(copy.notListed, { query: typed })}
                      </CommandItem>
                    )}
                  </CommandGroup>
                </CommandList>
              </Command>
            </div>
          ) : (
            <Button variant="outline" className="border-dashed" onClick={() => setSearching(true)}>
              {fill(copy.addAnother, { item: inSentence(item.label) })}
            </Button>
          )}
        </div>

        <SheetFooter className="flex-row items-center justify-between gap-sm border-t p-inset-lg">
          <p className="text-caption text-muted-foreground">{copy.saved}</p>
          <div className="flex gap-sm">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              {copy.later}
            </Button>
            <Button onClick={() => onOpenChange(false)}>{copy.done}</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
