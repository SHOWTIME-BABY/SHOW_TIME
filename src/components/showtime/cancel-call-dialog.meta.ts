import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "CancelCallDialog",
    layer: "showtime",
    category: "organisms",
    type: "container",
    description: "Confirms cancelling one Call: which night, that it leaves the calendar and the artists' feed, how many acts who applied are told, and that it can't be undone. Keep it / Cancel the night.",
    path: "src/components/showtime/cancel-call-dialog.tsx",
    exports: ["CancelCallDialog"],
    story: "Showtime/CancelCallDialog",
  },

  props: {
    copy: { type: "VenueCalendarCopy['cancelDialog']", required: true, description: "venueCalendarCopy(lang).cancelDialog." },
    name: { type: "string", required: true, description: "The night as the venue knows it: 'Indie concert · Tue 15 Dec'." },
    applicants: { type: "number", required: true, description: "Live applications (pending, shortlisted, confirmed): the acts the notifications trigger tells." },
    onConfirm: { type: "() => Promise<boolean>", required: true, description: "Cancels the Call (status = 'cancelled'); false shows 'Couldn't cancel' and keeps the dialog open." },
    trigger: { type: "ReactNode", description: "The button that opens it. Omit when opening from a menu item, with open / onOpenChange." },
    open: { type: "boolean", description: "Controlled open state (from a DropdownMenuItem)." },
    onOpenChange: { type: "(open: boolean) => void", description: "Controlled open state." },
  },

  variants: {
    axes: { applicants: ["none", "some"] },
    purpose: {
      "applicants.none": "'No one has applied yet.': nobody else is affected.",
      "applicants.some": "'3 acts who applied are told.': other people lose a night.",
    },
  },

  relationships: {
    requires: ["Dialog", "Button"],
    commonPartners: ["VenueCalendar (List → More → Cancel this night)", "PostCallForm footer when editing"],
    triggers: ["onConfirm"],
    blocksWhen: [{ when: "cancelling is in progress", effect: "Both buttons wait and the dialog can't be closed." }],
    role: "role=dialog named by its title.",
    keyboardSupport: "Escape or Keep it closes; Tab reaches Cancel the night.",
    screenReader: "Reads the night, what happens, then who is told.",
  },

  tokens: {
    color: { told: "bg-secondary", icon: "text-destructive", error: "text-error" },
    spacing: { gap: "gap-lg" },
    typography: { told: "text-label", error: "text-caption" },
  },

  aiHints: {
    priority: "low",
    keywords: ["cancel call", "cancel night", "annuler la date", "cancel date"],
    selectionCriteria: {
      "A venue cancels one Call": "CancelCallDialog.",
      "Deleting the whole account": "DeleteAccountDialog, which lists every night it cancels.",
      "An act leaves a confirmed gig": "The Drop out sheet, not this.",
    },
    usage: {
      useCases: ["Venue Calendar List → More → Cancel this night", "Edit a Call → Cancel this night"],
      commonPatterns: [
        { name: "From a menu", composition: "DropdownMenuItem onSelect sets open; <CancelCallDialog open onOpenChange … /> outside the menu." },
        { name: "From a button", composition: "<CancelCallDialog trigger={<Button variant=\"ghost\">Cancel this night</Button>} … />." },
      ],
      antiPatterns: [
        { scenario: "Cancelling straight from the menu item.", reason: "It can't be undone and tells other people.", alternative: "Always through this dialog." },
        { scenario: "Deleting the Call row.", reason: "Applicants keep a record of a cancelled night (cancelled banner); the database refuses deletes.", alternative: "onConfirm sets status = 'cancelled'." },
      ],
    },
  },

  sources: ["docs/context.md (decisions 18 Nov 2026: cancelled Calls leave the calendar; 26 Nov 2026: cancelling notifies applicants)", "supabase/migrations/20261121120100_access_rules.sql (sync_availability_status keeps cancelled)"],
} satisfies ComponentMeta;
