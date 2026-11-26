import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "NotificationRow",
    layer: "showtime",
    category: "molecules",
    type: "display",
    description: "One piece of news: a pink dot while unread, optionally the venue's photo and a coloured kind label, what changed, which Call, the time, and either one action link or the whole row as a link.",
    path: "src/components/showtime/notification-row.tsx",
    exports: ["NotificationRow", "NotificationRowData", "NotificationTone"],
    story: "Showtime/NotificationRow",
    wonder: ["Artist Notifications", "Notifications Panel"],
  },

  props: {
    notification: { type: "{ title; detail?; time; unread?; label?; image?; action? }", required: true, description: "Already translated and formatted." },
    href: { type: "string", description: "Whole row as a link (venue panel). Ignored when the row has an action." },
    unreadLabel: { type: "string", required: true, description: "Screen-reader word for the dot." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { side: ["artist", "venue"], read: ["read", "unread"], tone: ["accent", "warning", "muted"] },
    purpose: {
      "side.artist": "Venue photo, kind label and one action link (Confirm availability, Reply…).",
      "side.venue": "Text only; the whole row opens the Call or the applicant.",
      "read.read": "No dot, regular title.",
      "read.unread": "Pink dot, bolder title, '(unread)' for screen readers.",
      "tone.accent": "Good news for the act: shortlisted, confirmed, proposal.",
      "tone.warning": "Time-bound: applications closing soon.",
      "tone.muted": "Neutral: message, new Call, not selected, cancelled.",
    },
  },

  relationships: {
    mustBeChildOf: ["<li> in a list grouped by GroupHeading (Today / This week / Earlier)"],
    commonPartners: ["GroupHeading", "Avatar"],
    role: "A link (whole row) or a block with one link inside, never both.",
    keyboardSupport: "Tab to the row or its action, Enter to follow.",
    screenReader: "Reads the label, the title with '(unread)', the Call, then the time; the action link repeats the title after its label.",
  },

  tokens: {
    color: { dot: "bg-primary", accent: "text-primary", warning: "text-status-availability-open", muted: "text-muted-foreground", hover: "bg-overlay-hover" },
    spacing: { row: "px-inset-md", "row-y": "py-3", gap: "gap-sm" },
    typography: { title: "text-body", detail: "text-label", label: "text-caption", time: "text-caption" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["notification", "news", "activity", "update", "alert row", "bell"],
    selectionCriteria: {
      "News that needs nothing from the person": "NotificationRow in Notifications.",
      "Something only the venue can move forward": "Not this: an item in WaitingOnYou.",
      "A conversation": "Not this: ThreadRow in Inbox.",
    },
    usage: {
      useCases: ["Artist Notifications page", "Venue Notifications panel (bell)"],
      commonPatterns: [{ name: "Grouped list", composition: "<section><GroupHeading>Today</GroupHeading><ul><li><NotificationRow …/></li></ul></section>" }],
      antiPatterns: [
        { scenario: "Red for a kind label.", reason: "Red is only for errors (ADR 0006).", alternative: "accent, warning or muted." },
        { scenario: "An action link and a whole-row link together.", reason: "Two targets in one row; the inner link would sit inside the outer one.", alternative: "Pass action (artist) or href (venue), not both." },
      ],
    },
  },

  sources: ["Wonder: Artist Notifications", "Mobbin benchmark artists.md §6", "docs/context.md", "design-system/adr/0006-states-and-feedback-colours.md"],
} satisfies ComponentMeta;
