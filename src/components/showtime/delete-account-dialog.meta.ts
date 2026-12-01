import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "DeleteAccountDialog",
    layer: "showtime",
    category: "organisms",
    type: "container",
    description: "The last step before deleting an account: what's deleted, the upcoming nights it changes and who is told, a link to download the data first, and the venue's or act's name to type before the red button works.",
    path: "src/components/showtime/delete-account-dialog.tsx",
    exports: ["DeleteAccountDialog", "AffectedNight"],
    story: "Showtime/DeleteAccountDialog",
    wonder: ["Delete Account Dialog"],
  },

  props: {
    copy: { type: "SettingsCopy['deleteDialog']", required: true, description: "settingsCopy(lang).deleteDialog." },
    side: { type: '"venue" | "artist"', required: true, description: "Changes what's deleted and how nights are affected." },
    name: { type: "string", required: true, description: "The venue's or act's name, typed to confirm (case doesn't matter)." },
    affected: { type: "AffectedNight[]", required: true, description: "Upcoming Calls (venue) or gigs and open applications (act), each with who is told." },
    onDownload: { type: "() => void", description: "Shows 'Want a copy first? Download your data'. Omit once requested." },
    onConfirm: { type: "() => void", required: true, description: "prepare_account_deletion(), then the server deletes the auth user." },
    trigger: { type: "ReactNode", required: true, description: "The 'Delete…' button in Settings → Your data." },
  },

  variants: {
    axes: { side: ["venue", "artist"] },
    purpose: {
      "side.venue": "Upcoming Calls are cancelled; applicants and acts are told.",
      "side.artist": "Upcoming gigs: the venue is told the act dropped out; open applications are withdrawn.",
    },
  },

  relationships: {
    requires: ["Dialog"],
    commonPartners: ["SettingsRow tone=destructive (its action is the trigger)"],
    triggers: ["onConfirm", "onDownload"],
    blocksWhen: [{ when: "the typed name doesn't match", effect: "Delete account stays disabled." }],
    role: "role=dialog named by its title; the affected nights are a list named by the count line.",
    keyboardSupport: "Opens with focus in the name field; Escape or Keep my account closes; Tab reaches Delete once enabled.",
    screenReader: "Reads the title, what's deleted, then the nights and who is told.",
  },

  tokens: {
    color: { affected: "bg-secondary", icon: "text-destructive", note: "text-muted-foreground" },
    spacing: { gap: "gap-lg" },
    typography: { count: "text-label", "count-weight": "font-title", impact: "text-caption" },
  },

  aiHints: {
    priority: "low",
    keywords: ["delete account", "close account", "danger zone", "confirm deletion"],
    selectionCriteria: {
      "Deleting the whole account": "DeleteAccountDialog.",
      "Cancelling one Call or dropping out of one gig": "Their own dialogs (cancel Call, Drop out sheet), not this.",
    },
    usage: {
      useCases: ["Settings → Your data → Delete account (venue and artist)"],
      commonPatterns: [{ name: "From Settings", composition: "SettingsRow tone=destructive with action={<DeleteAccountDialog trigger={<Button variant=\"outline\">Delete…</Button>} />}." }],
      antiPatterns: [
        { scenario: "Deleting without listing the nights it cancels.", reason: "Other people lose a night; the person must see who before confirming.", alternative: "Pass affected from the upcoming Calls / applications." },
        { scenario: "A plain 'Are you sure?' confirm.", reason: "Too easy to click through for something final that affects others.", alternative: "Typing the name, as built." },
      ],
    },
  },

  sources: ["Wonder: Delete Account Dialog (approved 30 Nov 2026)", "supabase/migrations/20261130120000_settings.sql (prepare_account_deletion)"],
} satisfies ComponentMeta;
