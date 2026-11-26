import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Textarea",
    layer: "primitive",
    category: "atoms",
    type: "input",
    description: "Multi-line text that grows with its content. Same look as Input.",
    path: "src/components/ui/textarea.tsx",
    exports: ["Textarea"],
    story: "Primitives/Textarea",
  },

  props: {
    id: { type: "string", required: true, description: "Matches the Field's htmlFor." },
    placeholder: { type: "string", description: "An example or prompt, never the label." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeChildOf: ["Field"],
    role: "Native <textarea>.",
    keyboardSupport: "Native.",
    screenReader: "Named by the Field label.",
  },

  tokens: {
    color: { background: "bg-card", border: "border-input", focus: "focus-visible:border-ring" },
    typography: { text: "text-body" },
    radius: { box: "rounded-md" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["textarea", "message", "notes", "multi-line"],
    selectionCriteria: {
      "Long text with a database length limit": "CountedTextarea instead.",
      "Message with no meaningful limit": "Textarea.",
    },
    usage: {
      useCases: ["Message to a venue", "Notes on a Call"],
      commonPatterns: [{ name: "In a field", composition: "<Field label=… htmlFor=\"m\"><Textarea id=\"m\" /></Field>" }],
      antiPatterns: [
        { scenario: "Textarea for a column with a length check.", reason: "Users hit the limit with no warning.", alternative: "CountedTextarea with the column's limit." },
      ],
    },
  },

  sources: ["design-system/README.md (Components)"],
} satisfies ComponentMeta;
