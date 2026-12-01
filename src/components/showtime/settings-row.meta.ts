import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "SettingsRow",
    layer: "showtime",
    category: "molecules",
    type: "interactive",
    description: "One row of Settings inside a ListCard: a title, a note, and on the right a Switch (the whole row toggles it), a link with a chevron, a value, or an action button.",
    path: "src/components/showtime/settings-row.tsx",
    exports: ["SettingsRow"],
    story: "Showtime/SettingsRow",
    wonder: ["Venue Desktop Settings", "Artist Settings", "Artist Settings Notifications"],
  },

  props: {
    title: { type: "string", required: true, description: "What the row is about: 'New applications', 'Email'." },
    note: { type: "string", description: "One line under the title: what it does, or why it's always on. Read as the switch's description." },
    switch: { type: "{ checked; onCheckedChange?; disabled? }", description: "A saved on/off. disabled + checked = always on (say why in note)." },
    href: { type: "string", description: "The row opens a section of its own (phones): chevron on the right." },
    action: { type: "ReactNode", description: "A small button on the right: 'Change', 'Request', 'Delete…', or a ToggleGroup (language)." },
    value: { type: "string", description: "A short value on the right: 'Later', '12 venues'." },
    icon: { type: "ReactNode", description: "A lucide icon on the left, on phone drill-in rows only." },
    tone: { type: '"default" | "destructive" | "muted"', default: '"default"', description: "destructive: Delete account. muted: something not available yet." },
  },

  variants: {
    axes: { right: ["switch", "link", "action", "value"], tone: ["default", "destructive", "muted"] },
    purpose: {
      "right.switch": "A setting saved as soon as it changes (notification kinds, the daily email).",
      "right.link": "Opens a section on its own screen (phones): Notifications, Venues you follow.",
      "right.action": "Something to do: change the email, request the data, delete the account.",
      "right.value": "A fact without an action ('Later').",
      "tone.default": "Everything else.",
      "tone.destructive": "Deleting the account, only.",
      "tone.muted": "A row shown for what's coming (alerts on your phone).",
    },
    invalidCombinations: [{ axes: { right: "switch", tone: "destructive" }, reason: "Nothing destructive is a switch: deletion goes through DeleteAccountDialog." }],
  },

  relationships: {
    mustBeChildOf: ["ListCard"],
    commonPartners: ["Switch", "GroupHeading above the card", "DeleteAccountDialog (as the Delete action)"],
    triggers: ["switch.onCheckedChange"],
    role: "A listitem. With a switch, the row is the switch's <label>; with href, the row is one link.",
    keyboardSupport: "Tab to the switch, link or button; Space toggles a switch.",
    screenReader: "A switch is named by the title and described by the note ('New applications, on, An act applied…').",
  },

  tokens: {
    color: { title: "text-foreground", note: "text-muted-foreground", destructive: "text-destructive", hover: "hover:bg-overlay-hover" },
    spacing: { inset: "px-inset-md", gap: "gap-sm" },
    typography: { title: "text-label", "title-weight": "font-title", note: "text-caption" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["settings row", "preference", "notification setting", "toggle row", "account row"],
    selectionCriteria: {
      "A saved on/off in Settings": "SettingsRow with switch.",
      "A row that opens a screen": "SettingsRow with href (Settings) or ListCardItem with href (content lists).",
      "A row of content (a track, a gig)": "ListCardItem, not SettingsRow.",
    },
    usage: {
      useCases: ["Venue and artist Settings: account, notifications, your data"],
      commonPatterns: [{ name: "A group of switches", composition: "GroupHeading + ListCard of SettingsRow with switch, one per notification kind." }],
      antiPatterns: [
        { scenario: "Putting the venue's or act's details (contacts for the night, links) in Settings.", reason: "Settings is about the person signed in; what others see is on the profile (Mía, 30 Nov 2026).", alternative: "The profile editor; at most a link to it." },
        { scenario: "A Save button under switch rows.", reason: "Switches save at once; a Save button makes people doubt it.", alternative: "Save on change." },
      ],
    },
  },

  sources: ["Wonder: Venue Desktop Settings, Artist Settings (approved 30 Nov 2026)", "docs/context.md (decision 30 Nov 2026: Settings)"],
} satisfies ComponentMeta;
