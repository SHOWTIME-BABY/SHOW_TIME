import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ListCard",
    layer: "showtime",
    category: "molecules",
    type: "container",
    description: "A card of rows split by hairlines: music, lineup, gigs, a Call's lineup and backline, the running order. ListCardItem is one row, plain or a whole-row link.",
    path: "src/components/showtime/list-card.tsx",
    exports: ["ListCard", "ListCardItem"],
    story: "Showtime/ListCard",
    wonder: ["Artist Profile (Music, Lineup)", "Artist Gig Page (Running order)", "Artist Call Page (Who's playing)"],
  },

  props: {
    as: { type: '"ul" | "ol"', description: "ol when the order means something (running order). Default ul." },
    "aria-label": { type: "string", description: "Only when no heading sits right above the list." },
    "ListCardItem.href": { type: "string", description: "Whole row becomes a link; http(s) opens a new tab, paths use next/link." },
    "ListCardItem.newTabLabel": { type: "string", description: "Screen-reader 'opens in a new tab' for external rows." },
    "ListCardItem.current": { type: "boolean", description: "The person's own row (their slot in the running order): pink tint, aria-current." },
    "ListCardItem.className": { type: "string", description: "Row layout only, e.g. justify-between." },
  },

  variants: {
    axes: { row: ["plain", "link", "current"] },
    purpose: {
      "row.plain": "Facts to read (lineup, open slots).",
      "row.link": "Each row opens something (a track, a gig).",
      "row.current": "The person's own row in a shared list.",
    },
  },

  relationships: {
    mustBeParentOf: ["ListCardItem (or a plain <li> for custom rows such as <details>)"],
    commonPartners: ["SectionHeading above it"],
    role: "A list (ul/ol) of listitems; link rows contain one link each.",
    keyboardSupport: "Tab moves through link rows; plain rows aren't focusable.",
    screenReader: "Announced as a list with its item count; ol keeps the numbers meaningful.",
  },

  tokens: {
    color: { card: "bg-card", divider: "border-border", hover: "bg-overlay-hover", current: "bg-primary/10" },
    spacing: { row: "px-inset-md", "row-y": "py-3", gap: "gap-sm" },
    typography: { row: "text-body" },
    radius: { card: "rounded-card" },
  },

  aiHints: {
    priority: "high",
    keywords: ["list", "rows", "card list", "divided list", "settings list", "running order"],
    selectionCriteria: {
      "A short list of like things inside a screen": "ListCard with ListCardItem rows.",
      "A list that is the whole screen (applications, inbox)": "Not this: ApplicationRow / ThreadRow in a plain list, grouped by GroupHeading.",
      "Label and value pairs (gear by category)": "Not this: a <dl> card, since a list would lose the term/value pairing.",
    },
    usage: {
      useCases: ["Profile music, lineup and gigs", "Gig page running order", "Call page lineup and backline"],
      commonPatterns: [{ name: "Section", composition: "<section><SectionHeading>Music</SectionHeading><ListCard>{rows}</ListCard></section>" }],
      antiPatterns: [
        { scenario: "Writing `flex flex-col divide-y rounded-card bg-card` by hand.", reason: "That is how the rows drifted apart before the 26 Nov cleanup (padding, hover, focus).", alternative: "ListCard." },
        { scenario: "A link inside a plain row next to other text.", reason: "Two targets in a short row are easy to miss.", alternative: "href on ListCardItem: the whole row is the link." },
      ],
    },
  },

  sources: ["Cleanup pass, docs/context.md 26 Nov 2026"],
} satisfies ComponentMeta;
