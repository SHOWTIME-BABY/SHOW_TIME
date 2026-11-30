import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "EquipmentChecklist",
    layer: "showtime",
    category: "organisms",
    type: "input",
    description:
      "What a venue has, ticked from Showtime's fixed equipment list (47 tags in 10 categories; the drum kit split into parts on 28 Nov), one labelled group per category.",
    path: "src/components/showtime/equipment-checklist.tsx",
    exports: ["EquipmentChecklist", "EquipmentGroup"],
    story: "Showtime/EquipmentChecklist",
    wonder: ["Venue Desktop Profile Edit (What's on your stage)"],
  },

  props: {
    groups: {
      type: "{ id: string; label: string; items: { id: string; label: string }[] }[]",
      required: true,
      description: "Build it with groupEquipment(rows, copy, lang) (src/components/venue-onboarding/equipment-groups.ts): categories in enum order, labels in the UI language (equipment_tags.label_en / label_fr).",
    },
    value: { type: "string[]", required: true, description: "Ticked tag slugs." },
    onChange: { type: "(value: string[]) => void", required: true, description: "Ticked slugs in list order (stable saves)." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["StageStep", "venue profile edit", "a count line ('5 of 47 ticked', aria-live) owned by the caller"],
    triggers: ["onChange"],
    role: "One <fieldset> per category with a <legend>; each tag is a Checkbox with a <label htmlFor> (the whole text is clickable).",
    keyboardSupport: "Tab moves through the boxes in reading order; Space toggles.",
    screenReader: "Announces the category (group) and each tag's label and state.",
  },

  tokens: {
    color: { "label-off": "text-muted-foreground", "label-on": "peer-data-[state=checked]:text-foreground" },
    spacing: { columns: "gap-x-lg", rows: "gap-y-md", items: "gap-xs" },
    typography: { category: "text-label", "category-weight": "font-title", item: "text-label" },
  },

  aiHints: {
    priority: "high",
    keywords: ["equipment", "gear", "backline", "pa", "stage", "checkboxes", "venue has"],
    selectionCriteria: {
      "A venue saying what it has": "EquipmentChecklist with every group.",
      "An artist saying what they need": "Not this: react-select filter on the same tags (decided stack); needs are searched, not reviewed.",
      "The exact model of a ticked item": "The gear detail panel (Wonder: Gear Detail Panel), not built yet.",
    },
    usage: {
      useCases: ["Venue onboarding, Your stage", "Venue profile edit, equipment section"],
      commonPatterns: [{ name: "Step", composition: "Heading with a 'n of total ticked' count, EquipmentChecklist, a line saying models can be added later." }],
      antiPatterns: [
        { scenario: "Replacing the checklist with a search box or react-select for venues.", reason: "Benchmark decision: reviewing a full grouped list is quicker than typing, and venues miss what they don't think to search.", alternative: "Keep the grouped checkboxes; search only on the artist side." },
        { scenario: "Free-text equipment ('Fender amp').", reason: "Venue equipment and artist needs share one vocabulary so matching is a set comparison (data model).", alternative: "Tick the tag; the exact model goes in the gear detail (venue_gear)." },
        { scenario: "Showing labels in one language only.", reason: "equipment_tags has label_en and label_fr (24 Nov 2026).", alternative: "groupEquipment(rows, copy, lang)." },
      ],
    },
  },

  sources: [
    "docs/data-model.md (EquipmentTag)",
    "supabase/migrations/20261124120000_equipment_tags_label_fr.sql",
    "~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1 and top 10 #2",
  ],
} satisfies ComponentMeta;
