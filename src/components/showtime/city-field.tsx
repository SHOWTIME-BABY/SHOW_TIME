"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MapPinIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** A town (or an address), with its position when it was picked from the suggestions. */
export type CityValue = { name: string; lat?: number; lng?: number; town?: string };
/**
 * One suggestion: `name` in bold, `area` under it. `fill` is what goes in the field when picked
 * (default: name); `town` is the town an address belongs to ("Paris 18e").
 */
export type CitySuggestion = { name: string; area: string; lat: number; lng: number; fill?: string; town?: string };

/**
 * French towns from the government's free list (geo.api.gouv.fr, no account), biggest first.
 * Only what the person types is sent.
 */
export async function searchFrenchTowns(query: string, signal?: AbortSignal): Promise<CitySuggestion[]> {
  const url = `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(query)}&fields=nom,departement,centre&boost=population&limit=5`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const rows: { nom: string; departement?: { code: string; nom: string }; centre?: { coordinates: [number, number] } }[] = await res.json();
  return rows
    .filter((r) => r.centre)
    .map((r) => ({
      name: r.nom,
      area: r.departement ? `${r.departement.nom} (${r.departement.code})` : "",
      lng: r.centre!.coordinates[0],
      lat: r.centre!.coordinates[1],
    }));
}

/**
 * French addresses from the government's address list (data.geopf.fr, free, no account), for a
 * venue's address: house numbers and streets, best match first.
 */
export async function searchFrenchAddresses(query: string, signal?: AbortSignal): Promise<CitySuggestion[]> {
  const url = `https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(query)}&autocomplete=1&index=address&limit=5`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data: {
    features: { geometry: { coordinates: [number, number] }; properties: { name: string; postcode?: string; city: string; district?: string } }[];
  } = await res.json();
  return data.features.map(({ geometry, properties: p }) => {
    const area = [p.postcode, p.city].filter(Boolean).join(" ");
    return {
      name: p.name,
      area,
      fill: `${p.name}, ${area}`,
      // "Paris 18e Arrondissement" → "Paris 18e", as the profile shows it.
      town: (p.district ?? p.city).replace(/ Arrondissement$/i, ""),
      lng: geometry.coordinates[0],
      lat: geometry.coordinates[1],
    };
  });
}

type CityFieldProps = {
  id: string;
  value: CityValue;
  onChange: (value: CityValue) => void;
  /** Where suggestions come from (default: French towns; `searchFrenchAddresses` for an address). Stories pass a fake one. */
  search?: (query: string, signal?: AbortSignal) => Promise<CitySuggestion[]>;
  invalid?: boolean;
  /** The Field's message id (hint or error). */
  describedBy?: string;
  /** The listbox's name, e.g. "Towns" or "Addresses". */
  listLabel: string;
  className?: string;
};

// A text field that suggests French towns as you type (decision 3 Dec 2026, review round 1). Picking
// one saves its position for "Calls near you"; the venue's address uses it too, with addresses
// (decision 3 Dec 2026, review round 4). Typing something not in the list still works
// (a town abroad), just without a position. A combobox with an inline list, not a popover, so it
// reads as a plain field on a phone.
export function CityField({ id, value, onChange, search = searchFrenchTowns, invalid, describedBy, listLabel, className }: CityFieldProps) {
  const listId = useId();
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef(false);

  useEffect(() => {
    const query = value.name.trim();
    if (!typed.current || query.length < 2 || value.lat !== undefined) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      search(query, controller.signal)
        .then((list) => {
          setSuggestions(list);
          setActive(-1);
          setOpen(list.length > 0);
        })
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value.name, value.lat, search]);

  function pick(s: CitySuggestion) {
    typed.current = false;
    onChange({ name: s.fill ?? s.name, lat: s.lat, lng: s.lng, town: s.town });
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const optionId = (i: number) => `${listId}-${i}`;

  return (
    <div className={cn("flex flex-col gap-sm", className)}>
      <Input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        autoComplete="off"
        value={value.name}
        onChange={(e) => {
          typed.current = true;
          if (e.target.value.trim().length < 2) setOpen(false);
          onChange({ name: e.target.value });
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      <ul id={listId} role="listbox" aria-label={listLabel} hidden={!open} className="overflow-hidden rounded-card border bg-card">
        {suggestions.map((s, i) => (
          <li
            key={`${s.name}-${s.area}`}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            // mousedown, so the pick happens before the field's blur closes the list.
            onMouseDown={(e) => {
              e.preventDefault();
              pick(s);
            }}
            onMouseEnter={() => setActive(i)}
            className={cn("flex cursor-pointer items-center gap-sm border-b px-inset-md py-3 last:border-b-0", i === active && "bg-overlay-hover")}
          >
            <MapPinIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label font-title">{s.name}</span>
              {s.area ? <span className="text-caption text-muted-foreground">{s.area}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
