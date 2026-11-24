import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "GenreSelect",
    layer: "showtime",
    category: "organisms",
    type: "input",
    description: "Genres wanted, searched and picked as removable chips (react-select), with one-click popular genres under the field.",
    path: "src/components/showtime/genre-select.tsx",
    exports: ["GenreSelect", "GenreOption"],
    story: "Showtime/GenreSelect",
    wonder: ["Venue Desktop Post A Call (Looking for)"],
  },

  props: {
    options: { type: "{ value: string; label: string }[]", required: true, description: "genre_tags in the UI language (label_en / label_fr); value is the slug." },
    value: { type: "string[]", required: true, description: "Picked slugs." },
    onChange: { type: "(value: string[]) => void", required: true, description: "New list." },
    popular: { type: "string[]", description: "Slugs offered as '+ Folk' chips; picked ones disappear from the row." },
    inputId: { type: "string", required: true, description: "For a <label htmlFor>; also react-select's instanceId (stable server/client ids)." },
    copy: { type: "{ placeholder; popular; noMatch; remove }", required: true, description: "Translated texts." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    requires: ["A <label htmlFor={inputId}> (Field)."],
    commonPartners: ["Field", "a line saying an empty list means any genre"],
    triggers: ["onChange"],
    role: "react-select combobox with a listbox; picked genres are removable chips.",
    keyboardSupport: "Type to filter, ↑/↓ and Enter to pick, Backspace removes the last chip, Esc closes. Popular chips are buttons.",
    screenReader: "react-select announces options, picks and removals (aria-live).",
  },

  tokens: {
    color: { field: "bg-card", border: "border-input", focus: "ring-ring/50", chip: "bg-secondary", menu: "bg-popover", "option-active": "bg-accent" },
    typography: { text: "text-body", chip: "text-label", popular: "text-caption" },
    radius: { field: "rounded-md", chip: "rounded-full", option: "rounded-sm" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["genre", "genres", "multi-select", "tags", "react-select", "looking for"],
    selectionCriteria: {
      "Genres a Call wants, or an artist filter": "GenreSelect.",
      "An artist picking their own 1 to 5 genres on a phone": "Not this: ChoiceChips grid (artist onboarding design).",
    },
    usage: {
      useCases: ["Post a Call, Looking for", "Artist feed filters (later)"],
      commonPatterns: [{ name: "In a Field", composition: "<Field label=\"Looking for\" htmlFor=\"genres\"><GenreSelect inputId=\"genres\" … /></Field>" }],
      antiPatterns: [
        { scenario: "Styling react-select with its default theme or a CSS file.", reason: "ADR 0008: Tailwind utilities on Showtime tokens only.", alternative: "unstyled + classNames, as the component does." },
        { scenario: "Free-text genres.", reason: "genre_tags is a curated list so feeds and filters match.", alternative: "Pick from options; new genres are added to the seed." },
      ],
    },
  },

  sources: ["docs/roadmap.md (react-select for tag pickers)", "supabase/migrations/20261123170000_genre_tags_seed.sql", "design-system/adr/0008-two-vocabularies-in-code.md"],
} satisfies ComponentMeta;
