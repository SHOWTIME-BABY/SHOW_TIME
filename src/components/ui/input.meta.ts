import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Input",
    layer: "primitive",
    category: "atoms",
    type: "input",
    description: "Single-line text input, 48px with the surface fill and 16px text (Showtime sizes set on the primitive).",
    path: "src/components/ui/input.tsx",
    exports: ["Input"],
    story: "Primitives/Input",
  },

  props: {
    id: { type: "string", required: true, description: "Matches the Field's htmlFor." },
    type: { type: "string", default: "text", description: "Use inputMode=\"numeric\" rather than type=number for counts (capacity)." },
    autoComplete: { type: "string", description: "Set it (organization, street-address, email): it saves typing." },
    "aria-invalid": { type: "boolean", description: "True when the Field shows an error." },
    "aria-describedby": { type: "string", description: "fieldIds(id).message when a hint or error is shown." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeChildOf: ["Field"],
    role: "Native <input>.",
    keyboardSupport: "Native.",
    screenReader: "Named by the Field label, described by its hint or error.",
  },

  tokens: {
    color: { background: "bg-card", border: "border-input", placeholder: "placeholder:text-muted-foreground", focus: "focus-visible:border-ring", invalid: "aria-invalid:border-destructive" },
    typography: { text: "text-body" },
    radius: { box: "rounded-md" },
  },

  aiHints: {
    priority: "high",
    keywords: ["input", "text field", "name", "address", "email", "number"],
    selectionCriteria: {
      "Short free text": "Input in a Field.",
      "Long text": "Textarea or CountedTextarea.",
      "Choosing from a list": "ChoiceChips (short) or a Command combobox (long).",
    },
    usage: {
      useCases: ["Venue name, address, capacity", "Act name", "Music link"],
      commonPatterns: [{ name: "In a field", composition: "<Field label=… htmlFor=\"x\"><Input id=\"x\" … /></Field>" }],
      antiPatterns: [
        { scenario: "Input without a Field (placeholder as the label).", reason: "No accessible name; placeholder vanishes.", alternative: "Wrap in Field." },
        { scenario: "type=\"number\" for capacity.", reason: "Spinners, scroll-to-change and locale quirks; validation is in code anyway.", alternative: "inputMode=\"numeric\" and validate." },
        { scenario: "className=\"h-9 text-sm\" to shrink it.", reason: "48px/16px is the Showtime size (also stops iOS zooming on focus).", alternative: "Keep the default; raise it if a dense table really needs another size." },
      ],
    },
  },

  sources: ["design-system/README.md (Components)", "Wonder: Venue Onboarding Basics (Field Box, 48px)"],
} satisfies ComponentMeta;
