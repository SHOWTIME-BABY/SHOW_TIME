import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "SaveActions",
    layer: "showtime",
    category: "molecules",
    type: "interactive",
    description:
      "Cancel / Save for an editor that saves with a button instead of automatically: at the bottom of the open section's card (section), or as a bar stuck to the bottom of the screen that appears while anything is unsaved and saves every changed section at once (bar).",
    path: "src/components/showtime/save-actions.tsx",
    exports: ["SaveActions"],
    story: "Showtime/SaveActions",
  },

  props: {
    copy: { type: "ProfileSaveCopy", required: true, description: "profileSaveCopy(lang): Save, Cancel, Saving…, Unsaved changes." },
    layout: { type: "'section' | 'bar'", required: true, description: "section: inside the section's card, always there. bar: sticky at the bottom of the page, only while there's something to save." },
    dirty: { type: "boolean", required: true, description: "Something to save. section: the buttons are active only then. bar: the bar shows only then." },
    saving: { type: "boolean", default: "false", description: "Both buttons wait; Save reads 'Saving…'. The bar stays up while saving." },
    onSave: { type: "() => void", required: true, description: "Saves (useSectionSave's save([section]) or save())." },
    onCancel: { type: "() => void", required: true, description: "Puts the values back as last saved (useSectionSave's discard)." },
    className: { type: "string", description: "Layout only. For the bar, the offset above a phone tab bar: 'max-md:bottom-20' in ArtistAppShell, 'max-lg:bottom-16' in VenueAppShell." },
  },

  variants: {
    axes: { layout: ["section", "bar"], state: ["clean", "dirty", "saving"] },
    purpose: {
      "layout.section": "The profile editors' layout (decision 7 Dec 2026, review round 2026-12-07 round 1, option A): each section saves on its own (benchmark venues.md §1).",
      "layout.bar": "Option B of the round, not chosen: one save for the whole page, like OpenSea's primary in a bottom bar. Kept for screens without sections; ask Mía before using it.",
      "state.clean": "section: Cancel and Save are there but disabled, so people learn where Save is. bar: hidden.",
      "state.dirty": "Cancel and Save active. bar: shows with a pink dot and 'Unsaved changes'.",
      "state.saving": "Both disabled, Save reads 'Saving…'.",
    },
  },

  relationships: {
    requires: ["Button", "useSectionSave (src/components/showtime/section-save.ts) for dirty / save / discard"],
    mustBeChildOf: ["section: the section's card, after its fields", "bar: the editor's page column, last, so it sticks to the bottom of the screen"],
    commonPartners: ["UnsavedChangesDialog (asked before leaving changes unsaved)", "SectionNav with unsaved dots", "The editor header's status line ('Unsaved changes' / 'Saved · just now')"],
    triggers: ["onSave", "onCancel"],
    blocksWhen: [
      { when: "nothing changed (section)", effect: "Cancel and Save are disabled: there's nothing to save or undo." },
      { when: "saving", effect: "Both buttons wait until the save resolves." },
    ],
    role: "section: two buttons. bar: role=region named 'Unsaved changes', so screen-reader users can jump to it.",
    keyboardSupport: "Tab reaches Cancel then Save. The bar sits at the end of the page, so it comes last in the tab order.",
    screenReader: "The header's status line (role=status) announces 'Unsaved changes' as soon as something changes; the buttons read 'Cancel', 'Save'.",
  },

  tokens: {
    color: { surface: "bg-card", dot: "bg-primary" },
    spacing: { "section-top": "mt-lg", "section-rule": "pt-inset-md", "bar-left": "pl-inset-md", "bar-under": "pb-inset-md", gap: "gap-sm" },
    typography: { label: "text-label" },
    radius: { bar: "rounded-card" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["save button", "save bar", "unsaved changes", "enregistrer", "modifications non enregistrées", "form footer", "contextual save bar"],
    selectionCriteria: {
      "A profile editor with sections": "layout='section' (decision 7 Dec 2026, docs/context.md), on both editors alike.",
      "A form that is one step of a setup (onboarding, Post a Call)": "Not this: the step's own Continue / Publish button.",
      "A setting that takes effect at once (notifications)": "Not this: Switch, no Save.",
      "Adding one item to a list inside a section (a contact)": "The item's own small form button, not this; the section's Save still saves the list.",
    },
    usage: {
      useCases: ["Venue profile editor (Save per section)", "Artist profile editor (Save per section)"],
      commonPatterns: [
        { name: "Per section", composition: "In the section card, after the TabsPrimitive.Content panels: <SaveActions layout=\"section\" dirty={save.isDirty(section)} onSave={() => save.save([section])} onCancel={() => save.discard([section])} />." },
        { name: "One bar", composition: "Last child of the editor's page column: <SaveActions layout=\"bar\" dirty={save.dirty.length > 0} onSave={() => save.save()} onCancel={() => save.discard()} className=\"max-md:bottom-20\" />." },
      ],
      antiPatterns: [
        { scenario: "Both layouts on the same screen.", reason: "Two Saves that save different things; people can't tell which one counts.", alternative: "One layout per editor." },
        { scenario: "A fixed bar with no bottom offset inside an app shell with a phone tab bar.", reason: "The tab bar covers it on phones.", alternative: "Pass the shell's offset in className." },
        { scenario: "Hiding the section layout until something changes.", reason: "The card jumps when the buttons appear, and people don't know where Save is.", alternative: "Always there, disabled until a change (benchmark artists.md §1: Behance's button stays disabled until the choice is valid)." },
        { scenario: "Saving automatically as well.", reason: "Mía chose an explicit Save (7 Dec 2026): changes count only when saved.", alternative: "Only onSave saves; the header says 'Unsaved changes' meanwhile." },
      ],
    },
  },

  sources: [
    "Review round 2026-12-07 round 1 (src/design-review/rounds/2026-12-07-round-1.stories.tsx): Mía picked A, save per section",
    "docs/context.md (decision 7 Dec 2026: save per section)",
    "Mobbin benchmark venues.md §1: each section saves on its own; Airtasker's footer under the section; OpenSea's primary in the bottom bar (annotations.md, OpenSea 5)",
    "Mobbin benchmark artists.md §1: Behance, Spotify: the button stays disabled until there's something valid to send",
    "ADR 0006: disabled controls",
  ],
} satisfies ComponentMeta;
