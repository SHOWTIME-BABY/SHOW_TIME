import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "CountedTextarea",
    layer: "showtime",
    category: "atoms",
    type: "input",
    description: "A Textarea with its character count in the bottom-right corner ('112 / 2000').",
    path: "src/components/showtime/field.tsx",
    exports: ["CountedTextarea"],
    story: "Showtime/Field",
    wonder: ["Venue Onboarding Basics"],
  },

  props: {
    value: { type: "string", required: true, description: "Controlled value (the count needs it)." },
    maxLength: { type: "number", required: true, description: "The database limit for this column (e.g. 2000 for venue_profiles.description)." },
    "...textarea props": { type: "React.ComponentProps<'textarea'>", description: "id, onChange, placeholder, aria-*." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeChildOf: ["Field"],
    role: "Native <textarea>; the count is aria-hidden.",
    keyboardSupport: "Native textarea.",
    screenReader: "Reads label and content. The count is visual only; maxLength stops input at the limit.",
  },

  tokens: {
    color: { background: "bg-card", border: "border-input", count: "text-muted-foreground", focus: "focus-visible:border-ring" },
    spacing: { "inset-x": "px-4" },
    typography: { text: "text-body", count: "text-caption" },
    radius: { box: "rounded-md" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["textarea", "description", "bio", "character count", "counter", "limit"],
    selectionCriteria: {
      "Free text stored in a column with a length check": "CountedTextarea with that limit.",
      "Short free text with no meaningful limit": "Textarea.",
    },
    usage: {
      useCases: ["Venue description (2000)", "Artist bio (2000)", "Application message"],
      commonPatterns: [{ name: "Described field", composition: "<Field label=\"In a few words\" htmlFor=\"d\"><CountedTextarea id=\"d\" maxLength={2000} value={v} onChange={…} /></Field>" }],
      antiPatterns: [
        { scenario: "A maxLength that differs from the database check.", reason: "The save fails or the UI rejects text the database would accept.", alternative: "Read the limit from supabase/migrations and keep it in a constant next to the form." },
        { scenario: "Uncontrolled use (defaultValue).", reason: "The count reads `value`; it would stay at 0.", alternative: "Control it with state." },
      ],
    },
  },

  sources: ["supabase/migrations/20261121120000_core_schema.sql (length checks)"],
} satisfies ComponentMeta;
