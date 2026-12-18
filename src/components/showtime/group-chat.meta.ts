import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "GroupChat",
    layer: "showtime",
    category: "organisms",
    type: "container",
    description: "The night's group chat: the venue and every act on the bill. Header with the night and who's in, messages with each writer's photo and name, events between them (\"Night Tram joined the bill\"), and a composer that is read-only on a cancelled night.",
    path: "src/components/showtime/group-chat.tsx",
    exports: ["GroupChat", "GroupChatItem", "GroupChatPerson"],
    story: "Showtime/GroupChat",
    wonder: [],
  },

  props: {
    copy: { type: "GroupChatCopy", required: true, description: "groupChatCopy(lang)." },
    title: { type: "string", required: true, description: "groupChatName() from group-chat-name.ts: the date, then the night's title or the acts headliner first (\"Tue 15 Sept · Indie concert\")." },
    people: { type: "GroupChatPerson[]", required: true, description: "Everyone but the viewer (venue first). Names go in the header." },
    items: { type: "GroupChatItem[]", required: true, description: "Messages (author, mine, body, time, day?) and events, oldest first, already formatted." },
    canWrite: { type: "boolean", required: true, description: "False on a cancelled night, or for the venue with no act on the bill yet." },
    notStarted: { type: "boolean", description: "The venue before its first message: shows what the chat is for and \"Write the first message\"." },
    readOnlyNote: { type: "string", description: "Shown instead of the composer when canWrite is false (default: the cancelled note)." },
    onSend: { type: "(body: string) => void", description: "Enter or the arrow button. Shift+Enter adds a line." },
    back: { type: "{ href; label }", description: "Phones: the back arrow to the list." },
    action: { type: "ReactNode", description: "A header button: \"View the gig\"." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { state: ["started", "notStarted", "readOnly"] },
    purpose: {
      "state.started": "Messages and the composer.",
      "state.notStarted": "The venue only: an intro on what the chat is for and a first-message placeholder. Acts never see a chat that isn't started.",
      "state.readOnly": "Cancelled night: the history and a note instead of the composer.",
    },
  },

  relationships: {
    mustBeChildOf: ["A pane that gives it height (flex column): the venue's Messages tab, the artist's Inbox"],
    commonPartners: ["ThreadRow with icon (the pinned row that opens it)", "GigMessages", "ArtistInbox"],
    triggers: ["onSend"],
    blocksWhen: [{ when: "canWrite is false", effect: "No composer; readOnlyNote is shown." }],
    role: "A region named by its h2 (the night), holding an ordered list named \"Group chat\" (focusable, it scrolls).",
    keyboardSupport: "Tab to the composer; Enter sends, Shift+Enter adds a line.",
    screenReader: "Each message is read with its writer's name (\"You:\" for your own), even when the name is only shown once per run.",
  },

  tokens: {
    color: { mine: "bg-primary/15", others: "bg-card", meta: "text-muted-foreground" },
    spacing: { inset: "px-inset-md md:px-inset-lg", gap: "gap-2" },
    typography: { body: "text-body", name: "text-caption", "name-weight": "font-title", time: "text-caption" },
    radius: { bubble: "rounded-card" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["group chat", "everyone on the bill", "lineup chat", "group message", "night chat"],
    selectionCriteria: {
      "Several people write in one conversation (venue + acts of a night)": "GroupChat.",
      "One act and the venue, about an application": "The private thread (GigMessages / ArtistInbox Thread), not GroupChat.",
    },
    usage: {
      useCases: ["Venue Messages tab: pinned group chat", "Artist Inbox: the group chat of a night the act plays"],
      commonPatterns: [{ name: "Pinned on top", composition: "A ThreadRow with icon={<UsersIcon />} above the one-to-one conversations opens GroupChat in the thread pane." }],
      antiPatterns: [
        { scenario: "Showing an act a group chat the venue hasn't opened.", reason: "The venue decides whether the night has a group chat (decision 29 Nov 2026); acts can't write until it has (can_write_gig_chat).", alternative: "Leave the act's Inbox and Gig page without it until the first venue message." },
        { scenario: "Putting application talk (confirming, pay) in the group chat.", reason: "Every act reads it; negotiations stay private per application.", alternative: "The private thread." },
        { scenario: "Hiding the writer's name on follow-up messages for screen readers too.", reason: "With several writers, a bubble without a name is ambiguous when read alone.", alternative: "The name is sr-only on follow-ups (as built)." },
      ],
    },
  },

  sources: ["Decision 29 Nov 2026 (review round 1, 28 Nov: poster question)", "Mobbin benchmark artists.md §5 (thread layout)"],
} satisfies ComponentMeta;
