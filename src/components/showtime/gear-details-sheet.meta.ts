import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "GearDetailsSheet",
    layer: "showtime",
    category: "organisms",
    type: "input",
    description:
      "Side panel for the optional details under one ticked piece of equipment: which model (from Showtime's list, or typed as written), how many, a note, a photo of the controls. Never required.",
    path: "src/components/showtime/gear-details-sheet.tsx",
    exports: ["GearDetailsSheet", "summarizeGear", "GearItem", "GearModelOption", "GearDetailsCopy"],
    story: "Screens/Venue onboarding/Your stage",
    wonder: ["Gear Detail Panel"],
  },

  props: {
    open: { type: "boolean", required: true, description: "Controlled; close it from onOpenChange." },
    onOpenChange: { type: "(open: boolean) => void", required: true, description: "Done, 'Add details later', Esc and the × all just close: details are already saved." },
    item: { type: "{ id; label; categoryLabel }", required: true, description: "The ticked tag (title and eyebrow)." },
    models: { type: "{ id; brand; model }[]", required: true, description: "gear_models for this tag (status listed)." },
    value: { type: "GearItem[]", required: true, description: "venue_gear rows for this tag, in order." },
    onChange: { type: "(items: GearItem[]) => void", required: true, description: "Called on every edit (saved as you go)." },
    copy: { type: "GearDetailsCopy", required: true, description: "Translated labels; must say it's optional and can be done later." },
  },

  variants: {
    axes: { state: ["empty", "with-items"] },
    purpose: {
      "state.empty": "No details yet: the 'Which model?' search is open.",
      "state.with-items": "One card per item, then '+ Add another …' to search again.",
    },
  },

  relationships: {
    requires: ["A trigger under a ticked item that shows summarizeGear(items) or an 'optional' add label (EquipmentChecklist onEditDetails)."],
    commonPartners: ["EquipmentChecklist", "StageStep", "Command (model search)", "Sheet"],
    triggers: ["onChange", "onOpenChange"],
    blocksWhen: [{ when: "quantity is 1 or 50", effect: "The matching − or + button is disabled (venue_gear.quantity is 1 to 50)." }],
    role: "Modal side sheet (role=dialog) named by the item; the model search is a combobox with a listbox of options.",
    keyboardSupport: "Focus starts in the search; arrows move through models, Enter picks; Esc or either footer button closes and returns focus.",
    screenReader: "Announces the item and the optional wording on open; quantity changes are announced (aria-live).",
  },

  tokens: {
    color: { search: "border-primary", "card-border": "border-border", muted: "text-muted-foreground", "not-listed-icon": "text-primary" },
    spacing: { inset: "p-inset-lg", cards: "gap-md" },
    typography: { title: "text-title-sm", eyebrow: "text-caption", model: "text-body", brand: "text-caption" },
    radius: { card: "rounded-card", thumb: "rounded-md" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["gear", "model", "brand", "equipment details", "backline", "quantity", "side panel"],
    selectionCriteria: {
      "Saying which exact amp, mic or kit a venue has": "GearDetailsSheet from the item's link.",
      "Saying whether the venue has it at all": "Not this: the EquipmentChecklist tick.",
    },
    usage: {
      useCases: ["Venue onboarding, Your stage", "Venue profile edit, equipment section"],
      commonPatterns: [{ name: "From the checklist", composition: "EquipmentChecklist onEditDetails={setEditing} → <GearDetailsSheet open item=… value={gear[id]} …/>" }],
      antiPatterns: [
        { scenario: "Requiring a model before Continue, or showing details as a step of their own.", reason: "Mía (24 Nov 2026): models are offered but never mandatory; venues must see they can skip and come back.", alternative: "Keep the optional wording in the intro, the footer, and the link label; Continue never checks details." },
        { scenario: "A single Done button with no way to leave half-way.", reason: "Venues fill this between other tasks; 'Add details later' must be as visible as Done.", alternative: "Keep both buttons; both close and keep what was entered." },
        { scenario: "Free text for the model with no list.", reason: "The list (gear_models) gives consistent names artists recognise; typed models become suggestions the team reviews.", alternative: "Search the list first; 'Not listed? Add … as it's written' as the last option." },
        { scenario: "Keeping details after the item is unticked.", reason: "The database removes them (venue_gear cascades on venue_equipment).", alternative: "Drop them when unticking, as StageStep does." },
      ],
    },
  },

  sources: ["supabase/migrations/20261123140000_venue_gear.sql", "docs/context.md (gear models, 23 Nov 2026)"],
} satisfies ComponentMeta;
