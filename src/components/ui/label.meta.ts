import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Label",
    layer: "primitive",
    category: "atoms",
    type: "display",
    description: "Form label (Radix). Field already renders one: use Label directly only outside a Field.",
    path: "src/components/ui/label.tsx",
    exports: ["Label"],
    story: "Primitives/Label",
  },

  props: { htmlFor: { type: "string", required: true, description: "id of the control it names." } },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["Input", "Textarea"],
    role: "<label>.",
    keyboardSupport: "Clicking focuses the control.",
    screenReader: "Becomes the control's accessible name.",
  },

  tokens: { typography: { text: "text-label", weight: "font-title" } },

  aiHints: {
    priority: "low",
    keywords: ["label"],
    selectionCriteria: { "Any form field": "Field (it includes the Label).", "A lone control in a toolbar": "Label, or aria-label on the control." },
    usage: {
      useCases: ["Inside Field"],
      commonPatterns: [],
      antiPatterns: [
        { scenario: "Label + Input + hint written by hand in a screen.", reason: "Repeats Field and drifts from it (spacing, error wiring).", alternative: "Field." },
      ],
    },
  },

  sources: ["src/components/showtime/field.tsx"],
} satisfies ComponentMeta;
