import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "EmptyState",
    layer: "showtime",
    category: "molecules",
    type: "display",
    description: "What a screen, tab or list says when there's nothing in it: one sentence on why and what to do next, with an optional button on whole-page empties.",
    path: "src/components/showtime/empty-state.tsx",
    exports: ["EmptyState"],
    story: "Showtime/EmptyState",
  },

  props: {
    size: { type: '"page" | "inline"', description: "page for a whole screen or tab (centred, roomy); inline for a search or a short list. Default page." },
    action: { type: "ReactNode", description: "One button or link, page only ('Browse Calls')." },
    className: { type: "string", description: "Layout only (inline padding, alignment)." },
  },

  variants: {
    axes: { size: ["page", "inline"] },
    purpose: {
      "size.page": "An empty Inbox, an empty Applications tab, no Calls in the city.",
      "size.inline": "No search match, nothing waiting on you, an empty rail.",
    },
  },

  relationships: {
    optionalSibling: ["Button (outline) as action"],
    role: "A paragraph (and the action).",
    keyboardSupport: "Only the action is focusable.",
    screenReader: "Read as normal text where the list would be.",
  },

  tokens: {
    color: { text: "text-muted-foreground" },
    spacing: { page: "py-xl", inline: "py-md", gap: "gap-md" },
    typography: { page: "text-body", inline: "text-label" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["empty", "no results", "nothing here", "zero state", "blank slate"],
    selectionCriteria: {
      "A screen or tab has nothing yet": "size page, with an action when there's an obvious next step.",
      "A search found nothing": "size inline, quoting what was searched.",
      "Something failed to load": "Not this: an error message.",
    },
    usage: {
      useCases: ["Calls feed, Inbox, Applications tabs", "Recommend search, applicant search, Calls rail, Waiting on you"],
      commonPatterns: [{ name: "Empty tab", composition: "<EmptyState action={<Button variant='outline' asChild><Link …>Browse Calls</Link></Button>}>No applications yet.</EmptyState>" }],
      antiPatterns: [
        { scenario: "An illustration or big icon above the sentence.", reason: "Empties are rare and short-lived on Showtime; the sentence and the action are what help.", alternative: "Text and one action." },
        { scenario: "Two or more actions.", reason: "An empty screen should point one way.", alternative: "Keep the most useful one." },
      ],
    },
  },

  sources: ["Cleanup pass 2, docs/context.md 26 Nov 2026"],
} satisfies ComponentMeta;
