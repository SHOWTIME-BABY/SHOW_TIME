import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "UnsavedChangesDialog",
    layer: "showtime",
    category: "organisms",
    type: "container",
    description:
      "Asked before leaving changes unsaved in an editor with a Save button: names the sections changed, then Save (saves and goes on) or Don't save (undoes them and goes on). Closing it stays where you were.",
    path: "src/components/showtime/unsaved-changes-dialog.tsx",
    exports: ["UnsavedChangesDialog"],
    story: "Showtime/UnsavedChangesDialog",
  },

  props: {
    copy: { type: "ProfileSaveCopy", required: true, description: "profileSaveCopy(lang); the title, body and buttons are under copy.leave." },
    open: { type: "boolean", required: true, description: "useSectionSave's dialog.open: set by guard() when a navigation would leave changes unsaved." },
    onOpenChange: { type: "(open: boolean) => void", required: true, description: "Closing (Escape, outside) cancels the navigation; ignored while saving." },
    sections: { type: "string[]", required: true, description: "Titles of the changed sections, already translated: « Genres », « Genres » et « Photos »." },
    saving: { type: "boolean", default: "false", description: "Both buttons wait; Save reads 'Saving…'." },
    failed: { type: "boolean", default: "false", description: "The save failed: the dialog stays open with an error line." },
    onSave: { type: "() => void", required: true, description: "Saves those sections, then does what was asked (switch section, go back, open the profile)." },
    onDiscard: { type: "() => void", required: true, description: "Puts those sections back as last saved, then does what was asked." },
  },

  variants: {
    axes: { sections: ["one", "several"], state: ["asking", "saving", "failed"] },
    purpose: {
      "sections.one": "Save per section: only the open section can have changes.",
      "sections.several": "One save bar: every changed section is named.",
      "state.asking": "Save (primary) and Don't save (outline).",
      "state.saving": "Both wait.",
      "state.failed": "Error line under the text; the navigation doesn't happen.",
    },
  },

  relationships: {
    requires: ["Dialog", "Button", "useSectionSave's guard() and dialog"],
    commonPartners: ["SaveActions", "SectionNav (switching section)", "The phone back button to the section list", "Links that leave the editor (View profile)"],
    triggers: ["onSave", "onDiscard"],
    blocksWhen: [{ when: "saving", effect: "Both buttons wait and the dialog can't be closed." }],
    role: "role=dialog named by its title, described by the text naming the sections.",
    keyboardSupport: "Focus moves into the dialog; Tab reaches Don't save then Save; Escape stays put.",
    screenReader: "'Save your changes?, dialog. Your changes to “Genres” aren't saved yet…'",
  },

  tokens: {
    color: { error: "text-error" },
    spacing: { gap: "gap-lg" },
    typography: { error: "text-caption" },
  },

  aiHints: {
    priority: "low",
    keywords: ["unsaved changes", "discard changes", "leave page", "enregistrer vos modifications", "ne pas enregistrer"],
    selectionCriteria: {
      "Leaving an editor section with unsaved changes": "UnsavedChangesDialog, opened through useSectionSave's guard().",
      "Closing the browser tab or reloading with unsaved changes": "Not this (the page can't show a dialog then): the browser's own beforeunload prompt.",
      "Confirming something that can't be undone (cancel a Call)": "Not this: CancelCallDialog or a destructive dialog.",
    },
    usage: {
      useCases: ["Venue and artist profile editors: switching section, back to the list on phones, any link (the app menus, View profile) while a section is unsaved"],
      commonPatterns: [{ name: "From the hook", composition: "<UnsavedChangesDialog copy={saveCopy} {...save.dialog} sections={save.dialog.sections.map(sectionTitle)} failed={save.state === 'failed'} />" }],
      antiPatterns: [
        { scenario: "Don't save in red (destructive).", reason: "Nothing is deleted that was saved; it only drops the last edits.", alternative: "Outline button." },
        { scenario: "A third 'Cancel' button.", reason: "Three choices slow the common case; closing the dialog already stays put.", alternative: "Escape or clicking outside." },
        { scenario: "Asking when nothing changed.", reason: "Trains people to click through it.", alternative: "guard() asks only when a section is dirty." },
      ],
    },
  },

  sources: ["Review round 2026-12-07 round 1 and docs/context.md, decision 7 Dec 2026 (save per section: asks on switching section and before leaving)", "Dialog meta: short decisions in a Dialog, always a DialogTitle"],
} satisfies ComponentMeta;
