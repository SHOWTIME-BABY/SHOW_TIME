import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "AvailabilityCard",
    layer: "showtime",
    category: "organisms",
    type: "display",
    description: "A Call as artists see it in their feed: venue photo, venue, pay, date and name, genres, and the count line.",
    path: "src/components/showtime/availability-card.tsx",
    exports: ["AvailabilityCard", "AvailabilityCardData"],
    story: "Showtime/AvailabilityCard",
    wonder: ["Venue Desktop Post A Call (How artists will see it)", "Artist Call Feed (cards)"],
  },

  props: {
    call: {
      type: "{ venueName; coverSrc?; payType; payAmount?; dateLine; genres; countLine }",
      required: true,
      description: "Already formatted and translated. dateLine falls back to the genres when the Call has no title (data model). countLine is the ADR 0004 sentence.",
    },
    maxGenres: { type: "number", default: "2", description: "Genre chips before '+N'." },
  },

  variants: {
    axes: { pay: ["fixed_rate", "door_split", "other"] },
    purpose: {
      "pay.fixed_rate": "payType 'Fixed rate', payAmount '€100' per act.",
      "pay.door_split": "payType 'Door split', payAmount '70 / 30' (acts / venue).",
      "pay.other": "payType 'Unpaid' (see open question), no amount.",
    },
  },

  relationships: {
    commonPartners: ["StatusBadge (in the feed, once applications exist)", "Post a Call preview"],
    role: "<article> with a heading (venue name); the photo is decorative.",
    keyboardSupport: "None yet: in the feed it will be a link to the Call page.",
    screenReader: "Reads venue, pay, date line, genres, count line in order.",
  },

  tokens: {
    color: { card: "bg-card", border: "border-border", "count-line": "text-muted-foreground", placeholder: "bg-secondary" },
    spacing: { inset: "p-inset-md", rows: "gap-xs" },
    typography: { venue: "text-title-sm", date: "text-body", count: "text-caption", pay: "font-mono" },
    radius: { card: "rounded-card" },
  },

  aiHints: {
    priority: "high",
    keywords: ["call card", "availability", "gig card", "feed card", "date card", "preview"],
    selectionCriteria: {
      "A Call in the artist feed or a preview of one": "AvailabilityCard.",
      "A Call row in the venue's list or calendar": "Not this: a compact row (not built yet).",
    },
    usage: {
      useCases: ["Post a Call preview", "Artist feed"],
      commonPatterns: [{ name: "Preview", composition: "Fill from the form state: dateLine = first date + title (or genres), countLine = plural(looking, acts)." }],
      antiPatterns: [
        { scenario: "Writing 'Call' in French text.", reason: "Glossary: a Call is 'Date' in French UI.", alternative: "Use the French copy." },
        { scenario: "A count in the status badge ('1/3').", reason: "ADR 0004: the badge shows the status only; the count goes in the count line.", alternative: "countLine: '1 of 3 acts confirmed'." },
        { scenario: "Empty title shown as blank.", reason: "Data model: screens fall back to the genres.", alternative: "dateLine = date · title, or date · genres." },
      ],
    },
  },

  sources: ["design-system/adr/0004-status-vocabulary.md", "docs/glossary.md", "docs/data-model.md (Availability)"],
} satisfies ComponentMeta;
