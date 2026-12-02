import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "AvailabilityCard",
    layer: "showtime",
    category: "organisms",
    type: "display",
    description: "A Call as artists see it: stacked (big venue photo, for the Post a Call preview) or row (small photo, date in the accent colour, status and count line, for the artist feed).",
    path: "src/components/showtime/availability-card.tsx",
    exports: ["AvailabilityCard", "AvailabilityCardData"],
    story: "Showtime/AvailabilityCard",
    wonder: ["Venue Desktop Post A Call (How artists will see it)", "Artist Call Feed (cards)", "Artist Desktop Feed"],
  },

  props: {
    call: {
      type: "{ venueName; coverSrc?; payType; payAmount?; payHidden?; dateLine; genres; countLine }",
      required: true,
      description: "Already formatted and translated. dateLine falls back to the genres when the Call has no title (data model). countLine is the ADR 0004 sentence.",
    },
    maxGenres: { type: "number", default: "2", description: "Stacked: genre chips before '+N'." },
    layout: { type: '"stacked" | "row"', default: '"stacked"', description: "stacked = photo on top; row = thumbnail beside the facts (feed)." },
    href: { type: "string", description: "Row: the Call page; the whole card becomes the link." },
    lang: { type: "Locale", default: '"en"', description: "Row: the status badge's language." },
  },

  variants: {
    axes: { layout: ["stacked", "row"], pay: ["fixed_rate", "door_split", "other", "hidden"] },
    purpose: {
      "layout.stacked": "Post a Call preview: how one Call will look, photo first.",
      "layout.row": "The artist feed: a list where the date matters more than the photo (benchmark: Spotify, DICE). Pass when, subtitle and status.",
      "pay.fixed_rate": "payType 'Fixed rate', payAmount '€100' per act.",
      "pay.door_split": "payType 'Door split', payAmount '70 / 30' (acts / venue).",
      "pay.other": "payType 'Unpaid' (see open question), no amount.",
      "pay.hidden": "Logged-out visitors (decided 2 Dec 2026): payHidden 'Sign up to see the pay' with a lock replaces the type and amount. The database doesn't give visitors the pay columns, so never fill payType/payAmount for them.",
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
      "A Call in a list for artists (feed, followed venues)": "layout='row' with href.",
      "A Call row in the venue's list or calendar": "Not this: the venue's CallsRail rows.",
    },
    usage: {
      useCases: ["Post a Call preview", "Artist feed"],
      commonPatterns: [{ name: "Preview", composition: "Fill from the form state: dateLine = first date + title (or genres), countLine = plural(looking, acts)." }],
      antiPatterns: [
        { scenario: "Writing 'Call' in French text.", reason: "Glossary: a Call is 'Date' in French UI.", alternative: "Use the French copy." },
        { scenario: "A count in the status badge ('1/3').", reason: "ADR 0004: the badge shows the status only; the count goes in the count line.", alternative: "countLine: '1 of 3 acts confirmed'." },
        { scenario: "Empty title shown as blank.", reason: "Data model: screens fall back to the genres.", alternative: "dateLine = date · title, or date · genres; row subtitle = title, or genres." },
        { scenario: "A grid of big photos in the feed.", reason: "Benchmark (StubHub to avoid): the venue photo repeats down the list; date, venue and count matter more.", alternative: "layout='row'." },
      ],
    },
  },

  sources: ["design-system/adr/0004-status-vocabulary.md", "docs/glossary.md", "docs/data-model.md (Availability)"],
} satisfies ComponentMeta;
