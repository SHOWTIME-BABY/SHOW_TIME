import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Badge",
    layer: "primitive",
    category: "atoms",
    type: "display",
    description: "Small label for non-status tags: a genre on a card, 'New', a count of new applications.",
    path: "src/components/ui/badge.tsx",
    exports: ["Badge", "badgeVariants"],
    story: "Primitives/Badge",
  },

  props: {
    variant: { type: '"default" | "secondary" | "destructive" | "outline" | "ghost" | "link"', default: "default", description: "See variants.purpose." },
    asChild: { type: "boolean", description: "Render as a link." },
  },

  variants: {
    axes: { variant: ["default", "secondary", "destructive", "outline", "ghost", "link"] },
    purpose: {
      "variant.default": "Draws the eye (pink): a 'New' marker or a count needing action.",
      "variant.secondary": "Neutral tags: genres, venue type on a card.",
      "variant.destructive": "A problem needing attention (drop-out).",
      "variant.outline": "Quiet tags in dense lists.",
      "variant.ghost": "Tag inside a link row.",
      "variant.link": "A tag that navigates.",
    },
  },

  relationships: {
    role: "<span> (or the child with asChild).",
    keyboardSupport: "None unless asChild with a link.",
    screenReader: "Reads its text.",
  },

  tokens: {
    color: { "default-bg": "bg-primary", "secondary-bg": "bg-secondary", "destructive-bg": "bg-destructive", "destructive-text": "text-destructive-foreground" },
    radius: { shape: "rounded-full" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["badge", "tag", "label", "count", "new"],
    selectionCriteria: {
      "Status of a Call or application": "Not Badge: StatusBadge.",
      "Genre or venue type shown on a card": "variant=secondary.",
      "Choosing tags in a form": "Not Badge: ChoiceChips.",
    },
    usage: {
      useCases: ["Genres on a Call card", "New applications count on a calendar day"],
      commonPatterns: [],
      antiPatterns: [
        { scenario: "Badge with a status word ('Open', 'Shortlisted').", reason: "Statuses have fixed labels and colours (ADR 0004).", alternative: "StatusBadge." },
        { scenario: "Clickable Badge used as a filter chip.", reason: "No pressed state for screen readers.", alternative: "ChoiceChips." },
      ],
    },
  },

  sources: ["design-system/adr/0004-status-vocabulary.md"],
} satisfies ComponentMeta;
