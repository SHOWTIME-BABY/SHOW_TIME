import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ApplicationRow",
    layer: "showtime",
    category: "molecules",
    type: "navigation",
    description: "One of the artist's own applications: venue photo, venue, date and Call, status badge, where it stands, and for shortlisted rows the next step in pink with buttons under it.",
    path: "src/components/showtime/application-row.tsx",
    exports: ["ApplicationRow", "ApplicationRowData"],
    story: "Showtime/ApplicationRow",
    wonder: ["Artist Inbox (row style)"],
  },

  props: {
    application: { type: "{ venueName; coverSrc?; when; status; note?; nextStep? }", required: true, description: "Already formatted and translated." },
    lang: { type: '"fr" | "en"', required: true, description: "Language of the status badge." },
    href: { type: "string", required: true, description: "The Call page (the Gig page once that exists)." },
    actions: { type: "ReactNode", description: "Buttons under the row. Only for shortlisted applications the artist hasn't confirmed yet." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { status: ["pending", "retained", "accepted", "declined", "withdrawn"], move: ["theirs", "yours"] },
    purpose: {
      "status.pending": "Applied, the venue hasn't decided: note says when they applied and when applications close.",
      "status.retained": "Shortlisted: nextStep says who acts next.",
      "status.accepted": "Both sides confirmed: the gig.",
      "status.declined": "Not selected: note says when.",
      "status.withdrawn": "The artist withdrew: note says when.",
      "move.theirs": "Plain row, no background.",
      "move.yours": "Card background, pink next step and buttons (Confirm availability, Message).",
    },
    invalidCombinations: [{ axes: { status: "pending", move: "yours" }, reason: "A pending application waits on the venue; the artist can't write first (data model: Message)." }],
  },

  relationships: {
    mustBeChildOf: ["<li> in a list of applications"],
    commonPartners: ["StatusBadge", "Button (actions)", "Tabs (Active / Confirmed / Closed)"],
    role: "A link to the Call, followed by an optional group of buttons outside the link (no button inside a link).",
    keyboardSupport: "Tab to the row link, then to each action button.",
    screenReader: "Venue, status label, date and Call, note, next step; then the buttons.",
  },

  tokens: {
    color: { yours: "bg-card", hover: "bg-overlay-hover", "next-step": "text-primary", meta: "text-muted-foreground" },
    spacing: { inset: "p-3", gap: "gap-sm", "actions-indent": "pl-20" },
    typography: { venue: "text-body", "venue-weight": "font-title", meta: "text-caption" },
    radius: { row: "rounded-card", photo: "rounded-sm" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["my applications", "application status", "candidature", "tracker", "shortlisted", "confirm my side"],
    selectionCriteria: {
      "The artist's list of their own applications": "ApplicationRow.",
      "The venue's list of applicants to one Call": "ApplicantRow.",
      "An open Call in the feed": "AvailabilityCard layout='row'.",
    },
    usage: {
      useCases: ["Artist Applications screen"],
      commonPatterns: [{ name: "Tab list", composition: "Tabs Active / Confirmed / Closed, each a <ul> of <li><ApplicationRow …/></li> under group headings (Waiting on you / Waiting on the venue)." }],
      antiPatterns: [
        { scenario: "A progress bar or timeline on each row.", reason: "The flow forks (shortlisted → confirmed or not selected): a straight bar is wrong half the time (benchmark artists.md §4).", alternative: "The status badge plus one line on where it stands." },
        { scenario: "Buttons on pending, confirmed or closed rows.", reason: "Only a shortlisted application waits on the artist; extra buttons hide the one that matters.", alternative: "Pass actions only when the artist hasn't confirmed a shortlisted application." },
        { scenario: "A countdown on shortlisted rows.", reason: "Nothing in the data model expires a shortlist.", alternative: "Say who acts next, without a deadline." },
      ],
    },
  },

  sources: ["Mobbin benchmark artists.md §4", "docs/data-model.md (Application, Message)"],
} satisfies ComponentMeta;
