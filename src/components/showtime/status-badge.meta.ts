import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "StatusBadge",
    layer: "showtime",
    category: "atoms",
    type: "display",
    description:
      "Shows the status of a Call (availability) or of an application, with its label, icon and colour. Labels in French and English.",
    path: "src/components/showtime/status-badge.tsx",
    exports: ["StatusBadge", "AvailabilityStatus", "ApplicationStatus"],
    story: "Showtime/StatusBadge",
  },

  props: {
    group: { type: '"availability" | "application"', required: true, description: "Which object the status belongs to: a Call (Availability) or an Application." },
    status: {
      type: "AvailabilityStatus | ApplicationStatus",
      required: true,
      description: "The stored value, exactly as in the database (partially_filled, retained…). Must belong to `group`.",
    },
    lang: { type: '"fr" | "en"', required: true, description: "UI language of the label." },
    className: { type: "string", description: "Layout only (margins, alignment). Never colour." },
  },

  variants: {
    axes: {
      group: ["availability", "application"],
      status: ["open", "partially_filled", "filled", "cancelled", "pending", "retained", "accepted", "declined", "withdrawn", "dropped_out"],
    },
    purpose: {
      "group.availability": "Status of a Call: can artists still apply, is the lineup complete, was it cancelled.",
      "group.application": "Where one artist's application stands for one Call.",
      "status.open": "Call with no act confirmed yet. Amber, filled. Label: Open / Ouverte.",
      "status.partially_filled": "Call with some acts confirmed: same badge as open on purpose (the artist's question is 'can I still apply?'). Write the count next to it.",
      "status.filled": "Every place on the lineup is taken. Pink, filled. Label: Lineup complete / Programmation complète.",
      "status.cancelled": "Call cancelled by the venue. Grey, outline.",
      "status.pending": "Application not decided yet. Amber, outline.",
      "status.retained": "Application shortlisted by the venue. Pink, outline. Label: Shortlisted / Présélectionnée (stored value stays retained).",
      "status.accepted": "Artist confirmed on the lineup. Pink, filled. Label: Confirmed / Confirmée.",
      "status.declined": "Venue picked other acts. Grey, filled. Label: Not selected / Non retenue (never 'Declined' or 'Refusé').",
      "status.withdrawn": "Artist withdrew the application. Grey, outline.",
      "status.dropped_out": "A confirmed act dropped out of the gig. Grey, outline, log-out icon. Only the act sees it.",
    },
    invalidCombinations: [
      { axes: { group: "availability", status: "pending" }, reason: "pending is an application status." },
      { axes: { group: "availability", status: "retained" }, reason: "retained is an application status." },
      { axes: { group: "availability", status: "accepted" }, reason: "accepted is an application status." },
      { axes: { group: "availability", status: "declined" }, reason: "declined is an application status." },
      { axes: { group: "availability", status: "withdrawn" }, reason: "withdrawn is an application status." },
      { axes: { group: "availability", status: "dropped_out" }, reason: "dropped_out is an application status." },
      { axes: { group: "application", status: "open" }, reason: "open is a Call (availability) status." },
      { axes: { group: "application", status: "partially_filled" }, reason: "partially_filled is a Call (availability) status." },
      { axes: { group: "application", status: "filled" }, reason: "filled is a Call (availability) status." },
      { axes: { group: "application", status: "cancelled" }, reason: "cancelled is a Call (availability) status." },
    ],
  },

  relationships: {
    commonPartners: ["Call card (count line next to the badge)", "Applicant row", "Gig page header"],
    role: "Plain text in a <span>; the label is the accessible name, the icon is aria-hidden.",
    keyboardSupport: "None: not focusable, not interactive.",
    screenReader: "Reads the label only ('Shortlisted'). Colour and icon are never the only signal (WCAG 1.4.1).",
  },

  tokens: {
    color: {
      "availability-open": "text-status-availability-open",
      "availability-filled": "text-status-availability-filled",
      "availability-cancelled": "border-status-availability-cancelled",
      "application-pending": "border-status-application-pending",
      "application-retained": "text-status-application-retained",
      "application-accepted": "bg-status-application-accepted/16",
      "application-declined": "text-status-application-declined",
      "application-withdrawn": "text-status-application-withdrawn",
    },
    spacing: { "icon-gap": "gap-xs" },
    typography: { label: "text-caption", weight: "font-title" },
    radius: { shape: "rounded-full" },
  },

  aiHints: {
    priority: "high",
    keywords: ["status", "badge", "pill", "open", "filled", "lineup complete", "pending", "retained", "shortlisted", "confirmed", "declined", "not selected", "withdrawn", "dropped out", "cancelled"],
    selectionCriteria: {
      "Showing whether a Call still takes applications": "group=availability with the Call's stored status.",
      "Showing one artist's application": "group=application with the application's stored status.",
      "Any other tag (genre, gear, venue type)": "Not this component: use Badge (primitive) or ChoiceChips.",
    },
    usage: {
      useCases: ["Call cards in the artist feed", "Call rows in the venue calendar and list", "Applicant rows and the review sheet", "Artist's My Applications list"],
      commonPatterns: [
        { name: "Badge + count line", composition: "<StatusBadge group=\"availability\" status={call.status} lang={lang} /> followed by a text line 'Looking for 3 acts' or '1 of 3 acts confirmed'." },
      ],
      antiPatterns: [
        { scenario: "Putting a count in the badge ('1/3', 'Full').", reason: "It reads as a cap on applications; there is no limit on how many artists can apply (ADR 0004).", alternative: "Badge shows the status only; write the count next to it." },
        { scenario: "Showing partially_filled as its own badge ('Partially filled').", reason: "For artists the question is 'can I still apply?', and yes, they can (ADR 0004).", alternative: "Pass status=\"partially_filled\": it renders the Open badge. Add the count line beside it." },
        { scenario: "Writing 'Declined' / 'Refusé' or 'Confirmed' as a stored value.", reason: "Labels map to stored values; the stored values are declined and accepted (ADR 0004, 0005).", alternative: "Pass the stored value; the component prints the agreed label." },
        { scenario: "Colouring a badge by hand (className=\"text-green-500\").", reason: "Status colours are tokens with checked contrast; ad-hoc colours break the three colour families.", alternative: "Use the status prop; for non-status tags use Badge." },
        { scenario: "Mixing groups (group=\"application\" status=\"open\").", reason: "The two status sets belong to two different objects (data model).", alternative: "Use the group the status belongs to; see invalidCombinations." },
      ],
    },
  },

  sources: ["design-system/adr/0004-status-vocabulary.md", "design-system/adr/0005-one-name-per-thing.md", "docs/glossary.md", "docs/data-model.md"],
} satisfies ComponentMeta;
