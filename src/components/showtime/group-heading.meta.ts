import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "GroupHeading",
    layer: "showtime",
    category: "atoms",
    type: "display",
    description: "Small uppercase label over a group of rows, with an optional count on the right (pink when the group needs the person).",
    path: "src/components/showtime/group-heading.tsx",
    exports: ["GroupHeading"],
    story: "Showtime/GroupHeading",
    wonder: ["Artist Inbox (Waiting on you)", "Venue Desktop Applicant Review (Calls rail months)"],
  },

  props: {
    as: { type: '"h2" | "h3"', description: "h2 when the groups are the screen's sections, h3 inside a titled section. Default h2." },
    id: { type: "string", description: "For aria-labelledby on the group's section." },
    count: { type: "number", description: "Items in the group." },
    highlight: { type: "boolean", description: "Pink count: the group waits on the person." },
    className: { type: "string", description: "Indent to line up with the rows (px-3)." },
  },

  variants: {
    axes: { count: ["none", "plain", "highlight"] },
    purpose: {
      "count.none": "Months in the Calls rail, search results.",
      "count.plain": "Waiting on the venue, Played.",
      "count.highlight": "Waiting on you.",
    },
  },

  relationships: {
    optionalSibling: ["A list of ThreadRow / ApplicationRow / rail links"],
    commonPartners: ["SectionHeading (one level up)"],
    role: "A heading (h2/h3).",
    keyboardSupport: "None; headings are reached with the screen reader's heading keys.",
    screenReader: "Reads the label then the count: 'Waiting on you 2'.",
  },

  tokens: {
    color: { label: "text-muted-foreground", highlight: "text-primary" },
    typography: { label: "text-caption", weight: "font-title" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["group label", "overline", "eyebrow", "list group", "month header"],
    selectionCriteria: {
      "Sorting rows into groups": "GroupHeading.",
      "Opening a part of the screen (Music, On stage)": "Not this: SectionHeading.",
    },
    usage: {
      useCases: ["Applications and Inbox groups", "Calls rail months", "Recommend search results"],
      commonPatterns: [{ name: "Group", composition: "<section aria-label={label}><GroupHeading count={n}>{label}</GroupHeading><ul>…</ul></section>" }],
      antiPatterns: [
        { scenario: "Pink count on every group.", reason: "Pink means 'this waits on you'; on every group it means nothing.", alternative: "highlight only on Waiting on you." },
      ],
    },
  },

  sources: ["Cleanup pass, docs/context.md 26 Nov 2026", "Mobbin benchmark artists.md §5"],
} satisfies ComponentMeta;
