import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "NumberStepper",
    layer: "showtime",
    category: "molecules",
    type: "input",
    description: "A small count with − and + buttons, for numbers people adjust by one or two (acts wanted, how many of an instrument).",
    path: "src/components/showtime/number-stepper.tsx",
    exports: ["NumberStepper"],
    story: "Showtime/NumberStepper",
    wonder: ["Venue Desktop Post A Call (Acts wanted)", "Onboarding Artist Act (lineup rows)"],
  },

  props: {
    value: { type: "number", required: true, description: "Current count." },
    onChange: { type: "(value: number) => void", required: true, description: "New count, already clamped to min/max." },
    min: { type: "number", default: "0", description: "The − button is disabled at it." },
    max: { type: "number", default: "99", description: "The + button is disabled at it (desired_artist_count: 20)." },
    label: { type: "string", required: true, description: "Names the group ('Acts wanted'); buttons read '<label>: one fewer'." },
    fewerLabel: { type: "string", required: true, description: "'one fewer' / 'un de moins'." },
    moreLabel: { type: "string", required: true, description: "'one more' / 'un de plus'." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["A sentence saying what the number means to others ('Artists see “Looking for 3 acts”')"],
    triggers: ["onChange"],
    blocksWhen: [{ when: "value is min or max", effect: "The matching button is disabled." }],
    role: "A group of two buttons around a live number.",
    keyboardSupport: "Tab to each button, Enter/Space to change.",
    screenReader: "Buttons named '<label>: one more'; the number is announced when it changes (aria-live).",
  },

  tokens: { typography: { value: "text-title-sm", weight: "font-title" }, spacing: { gap: "gap-md" }, radius: { buttons: "rounded-full" } },

  aiHints: {
    priority: "medium",
    keywords: ["stepper", "counter", "plus minus", "quantity", "acts wanted", "how many"],
    selectionCriteria: {
      "A count from about 1 to 20": "NumberStepper.",
      "Money, capacity, or any number people type": "Not this: an Input with inputMode=\"numeric\".",
    },
    usage: {
      useCases: ["Acts wanted on Post a Call", "Instrument counts in artist onboarding"],
      commonPatterns: [{ name: "Labelled row", composition: "Label and a line saying what it means on the left, NumberStepper on the right." }],
      antiPatterns: [
        { scenario: "Using it for capacity or a fee.", reason: "Pressing + 250 times is not an input.", alternative: "Input with inputMode=\"numeric\"." },
        { scenario: "No min/max from the database.", reason: "desired_artist_count is 1 to 20; the save would fail outside it.", alternative: "Pass the column's limits." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §2 (Acts wanted stepper)", "supabase/migrations/20261121120000_core_schema.sql (desired_artist_count)"],
} satisfies ComponentMeta;
