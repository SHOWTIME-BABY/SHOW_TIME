import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "PillTabs",
    layer: "showtime",
    category: "molecules",
    type: "navigation",
    description: "Rounded tabs with a count, splitting one list by where things stand (Applications, applicants by stage). PillTabsList + PillTab over Radix Tabs.",
    path: "src/components/showtime/pill-tabs.tsx",
    exports: ["PillTabsList", "PillTab"],
    story: "Showtime/PillTabs",
    wonder: ["Venue Desktop Applicant Review (Stage Filter Row)"],
  },

  props: {
    "PillTabsList.aria-label": { type: "string", required: true, description: "What the tabs split ('Applications by status')." },
    "PillTab.value": { type: "string", required: true, description: "Matches a Tabs content." },
    "PillTab.count": { type: "ReactNode", description: "A number, or '2/3' for slots filled." },
  },

  variants: {
    axes: { state: ["active", "inactive"] },
    purpose: {
      "state.active": "Border and fill in the foreground colour.",
      "state.inactive": "Muted text, hairline border.",
    },
  },

  relationships: {
    requires: ["Radix Tabs Root (TabsPrimitive.Root or Tabs)"],
    mustBeParentOf: ["PillTab inside PillTabsList"],
    commonPartners: ["TabsPrimitive.Content", "GroupHeading inside each panel"],
    role: "tablist of tabs; each controls a tabpanel.",
    keyboardSupport: "Arrow keys move between tabs, Tab enters the panel.",
    screenReader: "'Active, tab, 1 of 3' then the count.",
  },

  tokens: {
    color: { active: "border-foreground", "active-bg": "bg-secondary", inactive: "text-muted-foreground", count: "text-muted-foreground" },
    spacing: { tab: "px-4", gap: "gap-2" },
    typography: { label: "text-label", weight: "font-title", count: "text-caption" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["tabs", "filter pills", "segmented", "status tabs", "stage filter"],
    selectionCriteria: {
      "Split one list by status, with counts": "PillTabs.",
      "Switch between different kinds of content (Upcoming / Past in a rail)": "Not this: the Tabs primitive.",
      "Filters that combine (genres, nearby)": "Not this: ChoiceChips.",
    },
    usage: {
      useCases: ["Artist Applications", "Review applicants stages"],
      commonPatterns: [{ name: "Status tabs", composition: "<TabsPrimitive.Root><PillTabsList aria-label>{<PillTab value count/>}</PillTabsList>{<TabsPrimitive.Content/>}</TabsPrimitive.Root>" }],
      antiPatterns: [
        { scenario: "Pill tabs that combine like filters.", reason: "Tabs show one panel at a time; filters add up.", alternative: "ChoiceChips." },
        { scenario: "A tab that's always empty.", reason: "It teaches people to ignore the row.", alternative: "Show it only once it has items (Dropped out)." },
      ],
    },
  },

  sources: ["Cleanup pass, docs/context.md 26 Nov 2026", "Mobbin benchmark venues.md top 10 #7"],
} satisfies ComponentMeta;
