import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "CityField",
    layer: "showtime",
    category: "molecules",
    type: "input",
    description: "A place field that suggests French towns (geo.api.gouv.fr) or, with searchFrenchAddresses, French addresses (data.geopf.fr) as you type, and keeps the picked place's position.",
    path: "src/components/showtime/city-field.tsx",
    exports: ["CityField", "CityValue", "CitySuggestion", "searchFrenchTowns", "searchFrenchAddresses"],
    story: "Showtime/CityField",
  },

  props: {
    id: { type: "string", required: true, description: "For the Field's <label htmlFor>." },
    value: { type: "{ name: string; lat?: number; lng?: number; town?: string }", required: true, description: "lat/lng (and town, for an address) only when picked from the list." },
    onChange: { type: "(value: CityValue) => void", required: true, description: "Typing sends { name }; picking sends the name and position." },
    search: { type: "(query, signal?) => Promise<CitySuggestion[]>", description: "Default searchFrenchTowns; searchFrenchAddresses for a street address. Stories and tests pass a fake." },
    listLabel: { type: "string", required: true, description: "The suggestion list's name ('Towns' / 'Villes')." },
    invalid: { type: "boolean", description: "From the Field's error." },
    describedBy: { type: "string", description: "fieldIds(id).message." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    requires: ["Field (label, hint, error)"],
    triggers: ["onChange"],
    role: "Input as combobox controlling an inline listbox of up to 5 towns, biggest first.",
    keyboardSupport: "Type 2 letters; ↑/↓ move through the towns; Enter picks; Esc closes. Tab leaves with what was typed.",
    screenReader: "The field announces the list as expanded and the active town (aria-activedescendant).",
  },

  tokens: {
    color: { list: "bg-card", "option-active": "bg-overlay-hover", area: "text-muted-foreground" },
    spacing: { "option-x": "px-inset-md", "option-y": "py-3", gap: "gap-sm" },
    typography: { town: "text-label", area: "text-caption" },
    radius: { list: "rounded-card" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["city", "town", "ville", "location", "autocomplete", "address", "home city"],
    selectionCriteria: {
      "Where an act or venue is based (onboarding, profile)": "CityField.",
      "A full street address (venue onboarding, venue profile)": "CityField with search={searchFrenchAddresses}; the pick also gives the town (\"Paris 18e\") to show and save.",
      "Pick from a long fixed list (gear models)": "Popover + Command.",
    },
    usage: {
      useCases: ["Artist onboarding: Where do you play most?", "Venue onboarding: Address (with searchFrenchAddresses)"],
      commonPatterns: [{ name: "In a Field", composition: "<Field label htmlFor={id} error hint><CityField id value onChange listLabel describedBy={fieldIds(id).message} /></Field>" }],
      antiPatterns: [
        { scenario: "Requiring a pick from the list.", reason: "Acts based abroad or in a place the list spells differently would be stuck.", alternative: "Accept the typed name; only the position is missing." },
        { scenario: "Searching on every keystroke without a pause.", reason: "Floods a free public service.", alternative: "Keep the built-in 200 ms pause and the 2-letter minimum." },
      ],
    },
  },

  sources: ["Review round 2026-12-03 round 1 (city suggestions, option A)", "Review round 2026-12-03 round 4 (address suggestions, option A)", "docs/context.md"],
} satisfies ComponentMeta;
