import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Toggle",
    layer: "primitive",
    category: "atoms",
    type: "interactive",
    description: "A single on/off button (Radix), e.g. 'Show cancelled' in a toolbar.",
    path: "src/components/ui/toggle.tsx",
    exports: ["Toggle", "toggleVariants"],
    story: "Primitives/Toggle",
  },

  props: {
    pressed: { type: "boolean", description: "Controlled state." },
    variant: { type: '"default" | "outline"', default: "default", description: "outline in toolbars." },
    size: { type: '"default" | "sm" | "lg"', default: "default", description: "Height." },
  },

  variants: {
    axes: { variant: ["default", "outline"], size: ["default", "sm", "lg"] },
    purpose: {
      "variant.default": "Inside a toolbar with other quiet controls.",
      "variant.outline": "Standing alone, needs an edge.",
      "size.default": "Desktop toolbars.",
      "size.sm": "Dense rows.",
      "size.lg": "Phones.",
    },
  },

  relationships: {
    role: "<button aria-pressed>.",
    keyboardSupport: "Space/Enter toggles.",
    screenReader: "Announces 'pressed' / 'not pressed'.",
  },

  tokens: { color: { on: "data-[state=on]:bg-accent", hover: "hover:bg-muted" }, radius: { box: "rounded-md" } },

  aiHints: {
    priority: "low",
    keywords: ["toggle", "on off", "switch view"],
    selectionCriteria: {
      "One of several options": "ToggleGroup or ChoiceChips.",
      "A setting that persists (notifications on)": "A Switch (not installed yet: add shadcn Switch).",
    },
    usage: {
      useCases: ["Show cancelled Calls on the calendar"],
      commonPatterns: [],
      antiPatterns: [
        { scenario: "Toggle for a saved setting.", reason: "A switch reads as a setting; a toggle as a view option.", alternative: "Add shadcn Switch." },
      ],
    },
  },

  sources: ["docs/roadmap.md (Designing against shadcn/ui)"],
} satisfies ComponentMeta;
