import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ToggleGroup",
    layer: "primitive",
    category: "molecules",
    type: "interactive",
    description: "Joined buttons for switching a view or picking days (Radix): Month / List, Mon…Sun.",
    path: "src/components/ui/toggle-group.tsx",
    exports: ["ToggleGroup", "ToggleGroupItem"],
    story: "Primitives/ToggleGroup",
  },

  props: {
    type: { type: '"single" | "multiple"', required: true, description: "One or several on." },
    variant: { type: '"default" | "outline"', description: "outline for a view switcher." },
    spacing: { type: "number", default: "0", description: "0 = joined segments." },
  },

  variants: {
    axes: { type: ["single", "multiple"], variant: ["default", "outline"] },
    purpose: {
      "type.single": "View switcher: Month / List.",
      "type.multiple": "Days of the week.",
      "variant.default": "Quiet, inside toolbars.",
      "variant.outline": "Standing alone as a segmented control.",
    },
  },

  relationships: {
    mustBeParentOf: ["ToggleGroupItem"],
    role: "single: radio group; multiple: toggle buttons.",
    keyboardSupport: "Arrow keys between items; Space toggles.",
    screenReader: "Each item's label and checked/pressed state. Needs aria-label on the group.",
  },

  tokens: { color: { on: "data-[state=on]:bg-accent" }, radius: { group: "rounded-md" } },

  aiHints: {
    priority: "low",
    keywords: ["segmented control", "view switch", "days", "month list"],
    selectionCriteria: {
      "Switching the calendar between Month and List": "type=single variant=outline.",
      "Picking genres or a venue type": "ChoiceChips instead (pills, wraps, max).",
    },
    usage: {
      useCases: ["Calendar Month / List switch (benchmark top 10 #6)"],
      commonPatterns: [],
      antiPatterns: [
        { scenario: "ToggleGroup for form answers that wrap over several lines.", reason: "Joined segments don't wrap well.", alternative: "ChoiceChips." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md top 10 #6"],
} satisfies ComponentMeta;
