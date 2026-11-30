import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ThreadRow",
    layer: "showtime",
    category: "molecules",
    type: "navigation",
    description: "One conversation in the artist's Inbox: venue photo, venue, time of the last message, the date and where the application stands, and the last message with a pink dot while unread.",
    path: "src/components/showtime/thread-row.tsx",
    exports: ["ThreadRow", "ThreadRowData"],
    story: "Showtime/ThreadRow",
    wonder: ["Artist Inbox (Inbox Row)"],
  },

  props: {
    thread: { type: "{ name; coverSrc?; line; preview; time; unread?; todo? }", required: true, description: "Already formatted and translated. todo: one word from the application's status (“Confirm”), shown as a pink pill on the last line." },
    href: { type: "string", required: true, description: "The conversation." },
    selected: { type: "boolean", description: "Open beside the list on desktop (aria-current=page)." },
    unreadLabel: { type: "string", required: true, description: "Screen-reader word for the dot." },
    kind: { type: '"venue" | "act"', description: "The other side: venue (artist Inbox, default) or act (venue Messages). Sets the photo's shape." },
    icon: { type: "ReactNode", description: "A lucide icon in place of the photo, for a row that isn't one person." },
    people: { type: "{ name; src?; kind }[]", description: "A group chat: the first two people's photos overlapped (venue first), so the row is recognisable at a glance." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { state: ["default", "selected"], read: ["read", "unread"] },
    purpose: {
      "state.default": "Transparent until hovered.",
      "state.selected": "Card background and border: the conversation shown beside the list.",
      "read.read": "Time and last message muted.",
      "read.unread": "Time and last message bright, pink dot at the end.",
    },
  },

  relationships: {
    mustBeChildOf: ["<li> in the Inbox list, under a group heading"],
    commonPartners: ["Inbox thread (artist-app/artist-inbox)"],
    role: "A link to the conversation, aria-current=page when it's the open one.",
    keyboardSupport: "Tab to it, Enter to open.",
    screenReader: "Venue, time, date and status, last message, '(unread)'.",
  },

  tokens: {
    color: { selected: "bg-card", "selected-border": "border-border", hover: "bg-overlay-hover", dot: "bg-primary", meta: "text-muted-foreground" },
    spacing: { inset: "p-3", gap: "gap-sm" },
    typography: { venue: "text-body", "venue-weight": "font-title", line: "text-caption", preview: "text-label" },
    radius: { row: "rounded-card", photo: "rounded-sm" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["inbox", "conversation", "thread", "message list", "unread"],
    selectionCriteria: {
      "A conversation with a venue": "ThreadRow.",
      "An application without the conversation": "ApplicationRow.",
      "The night's group chat in a list": "ThreadRow with people (the venue and the acts), named after the night.",
    },
    usage: {
      useCases: ["Artist Inbox"],
      commonPatterns: [{ name: "Grouped list", composition: "Headings Waiting on you / Waiting on the venue / Other conversations, each a <ul> of <li><ThreadRow …/></li>, newest first." }],
      antiPatterns: [
        { scenario: "A status badge in the row.", reason: "The Wonder row says the status in words on the second line; a badge next to the time crowds it.", alternative: "Put the status in `line`." },
        { scenario: "A “Your turn” pill worked out from who wrote last.", reason: "A goodbye or a group message isn't a question, so the guess is often wrong (IA review, 29 Nov 2026).", alternative: "thread.todo, set from the application's status: “Confirm availability” on a shortlist." },
        { scenario: "An unread count per row.", reason: "Threads are short; a dot says enough and the group heading counts who waits on you.", alternative: "unread: true." },
      ],
    },
  },

  sources: ["Wonder: Artist Inbox", "Mobbin benchmark artists.md §5 (Hinge Your turn / Their turn)"],
} satisfies ComponentMeta;
