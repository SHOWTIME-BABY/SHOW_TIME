import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "SectionNav",
    layer: "showtime",
    category: "molecules",
    type: "navigation",
    description: "The sections of a profile editor, visited in any order: each shows a tick when complete (or a dashed circle), a one-line summary of what's there or what's missing, and a pink dot when it has unsaved changes. Vertical Radix tabs.",
    path: "src/components/showtime/section-nav.tsx",
    exports: ["SectionNav", "SectionNavItem", "sectionSummary"],
    story: "Showtime/SectionNav",
    wonder: ["Venue Desktop Profile Edit (section list)"],
  },

  props: {
    items: { type: "{ value; title; summary; done; unsaved? }[]", required: true, description: "Already translated; summary says what's there ('6 photos') or what's missing. unsaved: changed but not saved yet (editors with a Save button)." },
    "aria-label": { type: "string", required: true, description: "'Profile sections'." },
    doneLabel: { type: "string", required: true, description: "Read after a complete section's title: 'complete'." },
    unsavedLabel: { type: "string", description: "Read after a section with unsaved changes: profileSaveCopy(lang).unsavedLabel. Needed as soon as an item can be unsaved." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { state: ["done", "missing"], selected: ["selected", "not-selected"], saved: ["saved", "unsaved"] },
    purpose: {
      "state.done": "Pink tick.",
      "state.missing": "Dashed circle; the summary says what to add.",
      "selected.selected": "Secondary background: the section open beside the list.",
      "selected.not-selected": "Transparent until hovered.",
      "saved.saved": "Nothing after the title (autosave editors are always this).",
      "saved.unsaved": "A pink dot after the title, read as 'unsaved changes' (review round 2026-12-07 round 1). Independent of done: a complete section can have unsaved changes.",
    },
  },

  relationships: {
    requires: ["TabsPrimitive.Root with orientation='vertical'"],
    mustBeParentOf: ["One TabsPrimitive.Content per item, beside the list"],
    commonPartners: ["A completeness card under the list", "SectionHeading in each panel"],
    role: "tablist (vertical) of tabs, each controlling a tabpanel.",
    keyboardSupport: "Up / Down arrows move between sections, Tab enters the panel.",
    screenReader: "'Photos, complete, unsaved changes, 6 photos, tab, 2 of 6'.",
  },

  tokens: {
    color: { unsaved: "bg-primary", done: "bg-primary", "done-icon": "text-primary-foreground", missing: "border-muted-foreground", selected: "bg-secondary", hover: "bg-overlay-hover", summary: "text-muted-foreground" },
    typography: { title: "text-body", "title-weight": "font-title", summary: "text-caption" },
    radius: { item: "rounded-card" },
    spacing: { item: "px-3", gap: "gap-sm" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["section list", "settings nav", "profile sections", "vertical tabs", "completion"],
    selectionCriteria: {
      "Editing a profile in sections, any order": "SectionNav.",
      "A first-time setup done in order (onboarding)": "Not this: StepList, with numbers and Continue.",
      "Switching between a few views of one list": "Not this: PillTabs.",
    },
    usage: {
      useCases: ["Venue profile editor", "Artist profile editor"],
      commonPatterns: [
        { name: "Summary that says what's missing", composition: "summary: sectionSummary([name, city], missingItems, copy.sections.basics) → 'MMT · Paris · add a bio' (or the empty text when nothing is there)." },
        { name: "Editor", composition: "<TabsPrimitive.Root orientation='vertical'><SectionNav …/><TabsPrimitive.Content value='photos'>…</TabsPrimitive.Content></TabsPrimitive.Root>" }
      ],
      antiPatterns: [
        { scenario: "Numbers on the sections.", reason: "They suggest an order; a profile is edited in any order.", alternative: "Ticks for done, dashed circles for missing." },
        { scenario: "A summary that only says 'Incomplete'.", reason: "It doesn't say what to add.", alternative: "Say what's missing ('Add your website') or what's there ('6 photos')." },
        { scenario: "A summary of what's there on a section that isn't complete ('MMT · Paris' without the bio).", reason: "It looks complete; Mía read the missing tick as caused by something else (7 Dec 2026).", alternative: "sectionSummary: what's there, then 'add a bio'." },
        { scenario: "Showing unsaved by swapping the tick for another icon.", reason: "Done and unsaved are separate facts; mixing them hides one.", alternative: "Keep the tick or dashed circle, add the dot after the title." },
      ],
    },
  },

  sources: ["Wonder: Venue Desktop Profile Edit", "Mobbin benchmark venues.md §1", "Review round 2026-12-07 round 1 (unsaved dot)"],
} satisfies ComponentMeta;
