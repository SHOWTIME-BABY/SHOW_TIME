import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "CityField",
    layer: "showtime",
    category: "molecules",
    type: "input",
    description: "A town field that suggests French towns as you type (geo.api.gouv.fr) and keeps the picked town's position.",
    path: "src/components/showtime/city-field.tsx",
    exports: ["CityField", "CityValue", "CitySuggestion", "searchFrenchTowns"],
    story: "Showtime/CityField",
  },

  props: {
    id: { type: "string", required: true, description: "For the Field's <label htmlFor>." },
    value: { type: "{ name: string; lat?: number; lng?: number }", required: true, description: "lat/lng only when picked from the list." },
    onChange: { type: "(value: CityValue) => void", required: true, description: "Typing sends { name }; picking sends the name and position." },
    search: { type: "(query, signal?) => Promise<CitySuggestion[]>", description: "Default searchFrenchTowns. Stories and tests pass a fake." },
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
      "A full street address": "Not this yet: towns only. An address search (api-adresse.data.gouv.fr) would be its own field.",
      "Pick from a long fixed list (gear models)": "Popover + Command.",
    },
    usage: {
      useCases: ["Artist onboarding: Where do you play most?"],
      commonPatterns: [{ name: "In a Field", composition: "<Field label htmlFor={id} error hint><CityField id value onChange listLabel describedBy={fieldIds(id).message} /></Field>" }],
      antiPatterns: [
        { scenario: "Requiring a pick from the list.", reason: "Acts based abroad or in a place the list spells differently would be stuck.", alternative: "Accept the typed name; only the position is missing." },
        { scenario: "Searching on every keystroke without a pause.", reason: "Floods a free public service.", alternative: "Keep the built-in 200 ms pause and the 2-letter minimum." },
      ],
    },
  },

  sources: ["Review round 2026-12-03 round 1 (city suggestions, option A)", "docs/context.md"],
} satisfies ComponentMeta;
