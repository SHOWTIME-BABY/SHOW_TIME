import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "LineupSlots",
    layer: "showtime",
    category: "molecules",
    type: "display",
    description: "The count line ('1 of 3 acts confirmed') with one bar per act wanted: filled = confirmed, outlined = someone shortlisted, grey = open.",
    path: "src/components/showtime/lineup-slots.tsx",
    exports: ["LineupSlots"],
    story: "Showtime/LineupSlots",
    wonder: ["Venue Desktop Applicant Review (Lineup Progress)", "Venue Desktop Gig Page"],
  },

  props: {
    total: { type: "number", required: true, description: "Availability.desired_artist_count." },
    confirmed: { type: "number", required: true, description: "Applications accepted." },
    shortlisted: { type: "number", default: "0", description: "Applications retained. Drawn only up to the open slots." },
    label: { type: "string", required: true, description: "The ADR 0004 count line, translated." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { fill: ["open", "partial", "complete"] },
    purpose: {
      "fill.open": "confirmed 0: grey bars (outlined where someone is shortlisted).",
      "fill.partial": "Some bars filled: the Call is partially_filled.",
      "fill.complete": "All filled: Lineup complete.",
    },
  },

  relationships: {
    commonPartners: ["StatusBadge (availability) next to the Call title", "Edit Call button"],
    role: "Text plus decorative bars (aria-hidden).",
    keyboardSupport: "None.",
    screenReader: "Reads the count line only; the bars repeat it.",
  },

  tokens: {
    color: { confirmed: "bg-status-application-accepted", shortlisted: "border-status-application-retained", open: "bg-secondary" },
    spacing: { bars: "gap-1" },
    typography: { label: "text-label", "label-weight": "font-title" },
    radius: { bar: "rounded-full" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["lineup", "slots", "acts confirmed", "progress", "fill bar", "count line"],
    selectionCriteria: {
      "How full a Call's lineup is, on venue screens": "LineupSlots.",
      "The count in the artist's Call card": "Not this: the AvailabilityCard count line.",
    },
    usage: {
      useCases: ["Call header on the Applicants tab", "Gig page"],
      commonPatterns: [{ name: "Call header", composition: "Title + StatusBadge on the left, LineupSlots + Edit Call on the right." }],
      antiPatterns: [
        { scenario: "Writing the count in the status badge.", reason: "ADR 0004: the badge is the status only.", alternative: "Badge 'Open' + LineupSlots label '1 of 3 acts confirmed'." },
        { scenario: "Bars without the label.", reason: "Colour and shape alone don't say the number.", alternative: "Always pass label." },
      ],
    },
  },

  sources: ["design-system/adr/0004-status-vocabulary.md", "docs/data-model.md (Availability, Booking placeholder slots)", "Mobbin benchmark venues.md §6 (Luma fill bar)"],
} satisfies ComponentMeta;
