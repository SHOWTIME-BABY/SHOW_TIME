import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Tabs",
    layer: "primitive",
    category: "molecules",
    type: "navigation",
    description: "Switches between views of the same thing (Radix): applicant stages, Upcoming / Past / Cancelled gigs.",
    path: "src/components/ui/tabs.tsx",
    exports: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
    story: "Primitives/Tabs",
  },

  props: {
    defaultValue: { type: "string", description: "Tab shown first (uncontrolled)." },
    "TabsList.variant": { type: '"default" | "line"', default: "default", description: "line for page-level tabs under a heading." },
  },

  variants: {
    axes: { variant: ["default", "line"] },
    purpose: {
      "variant.default": "Compact segmented tabs inside a panel.",
      "variant.line": "Page-level tabs under a heading (Gigs: Upcoming / Past / Cancelled).",
    },
  },

  relationships: {
    mustBeParentOf: ["TabsList > TabsTrigger", "TabsContent (one per trigger value)"],
    exposesState: ["value"],
    role: "tablist / tab / tabpanel, linked by ids.",
    keyboardSupport: "Arrow keys move between tabs; Tab moves into the panel.",
    screenReader: "Announces 'tab, 2 of 4, selected'.",
  },

  tokens: {
    color: { "list-bg": "bg-muted", "active-bg": "data-[state=active]:bg-background", "inactive-text": "text-muted-foreground" },
    radius: { trigger: "rounded-md" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["tabs", "segments", "stages", "filter views", "upcoming", "past"],
    selectionCriteria: {
      "Applicant stages with counts": "Tabs (benchmark top 10 #7: stage tabs, not a kanban).",
      "Progress through a setup": "StepList instead.",
      "Filtering a list by several independent criteria": "ChoiceChips or a filter bar instead.",
    },
    usage: {
      useCases: ["Applicants: Pending / Shortlisted / Confirmed x of y / Not selected", "Gigs: Upcoming / Past / Cancelled"],
      commonPatterns: [{ name: "Stage tabs with counts", composition: "TabsTrigger value=\"pending\">Pending · 7</TabsTrigger> …" }],
      antiPatterns: [
        { scenario: "A kanban board for applicants.", reason: "Benchmark decision: stage tabs with counts read faster for a handful of applicants.", alternative: "Tabs." },
        { scenario: "Tabs that each navigate to a different page.", reason: "Tabs switch panels in place.", alternative: "Links in a nav." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md top 10 #7 and #10"],
} satisfies ComponentMeta;
