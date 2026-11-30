import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "WaitingOnYou",
    layer: "showtime",
    category: "organisms",
    type: "navigation",
    description: "What only the venue can move forward, grouped Urgent / Review / Reply: a summary card (full sidebar) or a counted icon (compact sidebar), both opening the full panel beside the sidebar.",
    path: "src/components/showtime/waiting-on-you.tsx",
    exports: ["WaitingOnYou", "WaitingItem", "WaitingOnYouCopy"],
    story: "Showtime/WaitingOnYou",
    wonder: ["Waiting On You Panel", "Venue Desktop Calendar (Waiting On You Card)", "Venue Desktop Applicant Review (Waiting On You Compact)"],
  },

  props: {
    copy: { type: "WaitingOnYouCopy", required: true, description: "venueAppCopy(lang).waiting." },
    items: { type: "WaitingItem[]", required: true, description: "Already translated, most urgent first. Each with one or two actions (links)." },
    notificationsHref: { type: "string", required: true, description: "Where news lives (Notifications)." },
    trigger: { type: '"card" | "button" | "phone"', required: true, description: "card in the full sidebar, button in the compact one, phone in the phone top bar (opens full screen)." },
  },

  variants: {
    axes: { trigger: ["card", "button", "phone"] },
    purpose: {
      "trigger.card": "Full sidebar: the first two items and 'See all n'.",
      "trigger.button": "Compact sidebar: list icon with the count.",
      "trigger.phone": "Phone top bar: the same icon; the list opens as a full-screen dialog with Close (Wonder: Venue Mobile Waiting On You).",
    },
  },

  relationships: {
    mustBeChildOf: ["VenueAppShell (via its waiting prop)"],
    commonPartners: ["VenueAppShell", "Notifications (bell)"],
    role: "Popover (dialog) opened by a button, or a full-screen dialog on phones; groups are sections with headings.",
    keyboardSupport: "Enter / Space opens, Escape closes, Tab moves through the actions.",
    screenReader: "The compact button reads 'Waiting on you: 5'. The panel reads each group's heading, then title, Call, detail and actions.",
  },

  tokens: {
    color: { dot: "bg-primary", count: "bg-primary", "count-text": "text-primary-foreground", muted: "text-muted-foreground", row: "bg-card" },
    spacing: { inset: "p-inset-md", items: "gap-lg" },
    typography: { title: "text-title-sm", item: "text-body", detail: "text-label", group: "text-caption" },
    radius: { panel: "rounded-card" },
  },

  aiHints: {
    priority: "high",
    keywords: ["waiting on you", "to do", "action items", "inbox zero", "tasks", "urgent", "pending actions"],
    selectionCriteria: {
      "Something the venue has to do (confirm, review, reply)": "An item in WaitingOnYou.",
      "Something that just happened and needs nothing (new follower, artist confirmed after the venue)": "Not this: Notifications.",
    },
    usage: {
      useCases: ["Every venue app screen, through the shell"],
      commonPatterns: [
        { name: "Urgent", composition: "artist_confirmed (they said yes, the venue hasn't): View + Confirm. closing_soon (applications close within 48 h with pending ones): Review." },
        { name: "Review", composition: "new_applications per Call; open_slot when shortlisted acts haven't confirmed." },
        { name: "Reply", composition: "message: an artist wrote and the venue hasn't answered." },
      ],
      antiPatterns: [
        { scenario: "News in the list ('3 new followers').", reason: "The list is only what the venue must act on; each item leaves once done.", alternative: "Notifications." },
        { scenario: "An item without an action.", reason: "If there's nothing to do, it isn't waiting on the venue.", alternative: "Give it a View / Review / Reply link, or leave it out." },
      ],
    },
  },

  sources: ["Wonder: Waiting On You Panel", "docs/context.md (Waiting on you, venue home)"],
} satisfies ComponentMeta;
