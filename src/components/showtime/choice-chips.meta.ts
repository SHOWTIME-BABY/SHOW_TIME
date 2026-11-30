import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ChoiceChips",
    layer: "showtime",
    category: "molecules",
    type: "input",
    description: "Pill-shaped choices from a short, known list: one (venue type) or several with an optional maximum (genres, pick 1 to 5).",
    path: "src/components/showtime/choice-chips.tsx",
    exports: ["ChoiceChips", "ChipOption"],
    story: "Showtime/ChoiceChips",
    wonder: ["Venue Onboarding Basics", "Onboarding Artist Genres"],
  },

  props: {
    type: { type: '"single" | "multiple"', required: true, description: "One choice or several." },
    variant: { type: '"pill" | "tile"', description: "pill (default): a wrapping row. tile: a 3-column grid of larger tiles, for the onboarding genre grid and big either/or choices (pass grid-cols-2)." },
    options: { type: "{ value: string; label: string; disabled?: boolean }[]", required: true, description: "Values are stored values (enum or tag id); labels are translated UI text. disabled = not possible right now (say why in the Field hint)." },
    value: { type: "string (single) | string[] (multiple)", required: true, description: "Controlled value. \"\" means nothing chosen (single)." },
    onValueChange: { type: "(value) => void", required: true, description: "Called with the new value." },
    max: { type: "number", description: "multiple only: most chips on at once. The rest are disabled once reached." },
    "aria-label": { type: "string", description: "Group name when no visible legend names it. Inside <Field group> the legend does." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { type: ["single", "multiple"], variant: ["pill", "tile"] },
    purpose: {
      "variant.pill": "Forms and filters: compact, wraps.",
      "variant.tile": "Artist onboarding (phone): genres as a tile grid (benchmark artists.md §1: taste picked through a grid), band / solo.",
      "type.single": "One answer, optional: pressing the chosen chip again clears it (venue type).",
      "type.multiple": "Several answers; set max for 'pick up to N' (genres: max 5).",
    },
  },

  relationships: {
    commonPartners: ["Field (group)"],
    requires: ["Wrap in <Field label=… group> or pass aria-label, so the group has a name."],
    triggers: ["onValueChange"],
    blocksWhen: [
      { when: "type=multiple and value.length >= max", effect: "Chips that are off are disabled until one is turned off." },
      { when: "option.disabled", effect: "That chip can't be picked; if it was the value, the parent moves to a possible one and says so (Post a Call deadline)." },
    ],
    role: "Radix ToggleGroup: single = radio group (role=radio, aria-checked); multiple = toggle buttons (aria-pressed).",
    keyboardSupport: "Tab enters the group; arrow keys move between chips; Space/Enter toggles.",
    screenReader: "Announces each chip's label and its checked/pressed state; disabled chips are announced as dimmed.",
  },

  tokens: {
    color: {
      "border-off": "border-border",
      "text-off": "text-foreground",
      hover: "hover:bg-overlay-hover",
      "bg-on": "data-[state=on]:bg-primary",
      "text-on": "data-[state=on]:text-primary-foreground",
      focus: "focus-visible:ring-ring/50",
    },
    spacing: { "chip-gap": "gap-sm" },
    typography: { label: "text-label", "weight-on": "data-[state=on]:font-title" },
    radius: { shape: "rounded-full" },
  },

  aiHints: {
    priority: "high",
    keywords: ["chips", "pills", "tags", "choice", "genre", "venue type", "multi-select", "pick", "toggle"],
    selectionCriteria: {
      "Pick one of up to ~8 known options": "type=single.",
      "Pick several from up to ~20 known options": "type=multiple, with max if the product limits it.",
      "Search a long list (equipment models, cities)": "Not this component: Command in a Popover (combobox), or react-select for artist filters.",
      "Equipment the venue has": "Not this component: grouped checkboxes by category (benchmark decision).",
    },
    usage: {
      useCases: ["Venue type in venue onboarding", "Genres in artist onboarding (pick 1 to 5)", "Genres wanted on Post a Call"],
      commonPatterns: [
        { name: "Labelled group", composition: "<Field label=\"What kind of place is it?\" group><ChoiceChips type=\"single\" … /></Field>" },
      ],
      antiPatterns: [
        { scenario: "Using chips for a long list (40+ equipment tags, every city).", reason: "Chips are for scanning a short list at once; long lists need search or grouping (benchmark venues.md §1).", alternative: "Grouped checkboxes for equipment; Command combobox for searchable lists." },
        { scenario: "Using type=single for a required yes/no decision.", reason: "A single chip can be cleared by pressing it again, leaving no answer.", alternative: "A required field: validate on submit, or use two Buttons." },
        { scenario: "Translating option values (value=\"Salle de concert\").", reason: "Values are stored (venue_type enum, genre ids); only labels change with the language.", alternative: "value=\"concert_hall\", label from the copy file." },
        { scenario: "Rendering the group without a name.", reason: "Screen readers announce an unnamed group of buttons (axe fails the story).", alternative: "Field with group, or aria-label." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1", "docs/context.md (23 Nov 2026: genres, onboarding)", "supabase/migrations/20261123130000_venue_type.sql"],
} satisfies ComponentMeta;
