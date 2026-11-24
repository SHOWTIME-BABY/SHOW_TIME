import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Checkbox",
    layer: "primitive",
    category: "atoms",
    type: "input",
    description: "shadcn/ui Checkbox (Radix): one yes/no among a list, like a piece of equipment the venue has.",
    path: "src/components/ui/checkbox.tsx",
    exports: ["Checkbox"],
    story: "Showtime/EquipmentChecklist",
  },

  props: {
    id: { type: "string", required: true, description: "So a <label htmlFor> names it; the label is clickable." },
    checked: { type: "boolean | 'indeterminate'", description: "Controlled state." },
    onCheckedChange: { type: "(checked: boolean | 'indeterminate') => void", description: "Compare with `=== true`." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    optionalSibling: ["<label htmlFor> right after it (peer: the label can style itself from the checkbox's state)"],
    commonPartners: ["EquipmentChecklist", "Field (group)"],
    role: "role=\"checkbox\" button with aria-checked.",
    keyboardSupport: "Tab to focus, Space to toggle.",
    screenReader: "Reads its label and 'checked' / 'not checked'.",
  },

  tokens: {
    color: { border: "border-input", "checked-bg": "data-[state=checked]:bg-primary", "checked-tick": "data-[state=checked]:text-primary-foreground", focus: "focus-visible:ring-ring/50" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["checkbox", "tick", "check", "multi-select", "equipment"],
    selectionCriteria: {
      "Several yes/no answers from a fixed list, reviewed at a glance": "Checkbox rows in groups (EquipmentChecklist).",
      "A few short options shown as pills (genres)": "ChoiceChips instead.",
      "A setting that takes effect immediately": "A Switch (not installed yet).",
    },
    usage: {
      useCases: ["Venue equipment", "Agreeing to terms"],
      commonPatterns: [{ name: "Labelled row", composition: "<div className=\"flex items-center gap-2.5\"><Checkbox id=\"x\" /><label htmlFor=\"x\">…</label></div>" }],
      antiPatterns: [
        { scenario: "A Checkbox without a label element.", reason: "No accessible name and a 16px click target (axe fails the story).", alternative: "A <label htmlFor> next to it, so the whole text is clickable." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1 (Zillow grouped checkboxes)"],
} satisfies ComponentMeta;
