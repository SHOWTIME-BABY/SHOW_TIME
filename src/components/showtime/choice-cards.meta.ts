import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ChoiceCards",
    layer: "showtime",
    category: "molecules",
    type: "input",
    description: "A few big options to pick exactly one from, each with a title and a line on what it means, and a radio dot. Radix RadioGroup.",
    path: "src/components/showtime/choice-cards.tsx",
    exports: ["ChoiceCards", "ChoiceCard"],
    story: "Showtime/ChoiceCards",
    wonder: ["Onboarding Role Choice"],
  },

  props: {
    options: { type: "{ value; title; description }[]", required: true, description: "Two to four, translated." },
    value: { type: "string", required: true, description: "Controlled; one is always chosen." },
    onValueChange: { type: "(value: string) => void", required: true, description: "On choose." },
    "aria-label": { type: "string", required: true, description: "The question." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { state: ["checked", "unchecked"] },
    purpose: { "state.checked": "Pink border, card background, filled dot.", "state.unchecked": "Hairline border, empty dot." },
  },

  relationships: {
    commonPartners: ["A main button that names the choice ('Continue as an artist')"],
    role: "radiogroup of radios.",
    keyboardSupport: "Arrow keys move and choose, Tab leaves the group.",
    screenReader: "'I play, Artist, band or solo act…, radio, checked, 1 of 2'.",
  },

  tokens: {
    color: { checked: "border-primary", "checked-bg": "bg-card", dot: "bg-primary", description: "text-muted-foreground" },
    typography: { title: "text-title-sm", description: "text-body" },
    radius: { card: "rounded-card" },
    spacing: { inset: "p-inset-md", gap: "gap-sm" },
  },

  aiHints: {
    priority: "low",
    keywords: ["radio cards", "role choice", "plan picker", "big options", "either or"],
    selectionCriteria: {
      "One choice that needs a sentence of explanation each": "ChoiceCards.",
      "Short labels, one or several": "Not this: ChoiceChips.",
    },
    usage: {
      useCases: ["Artist or venue at sign-up"],
      commonPatterns: [{ name: "Choose once", composition: "<ChoiceCards …/> then a note it can't be changed and <Button>Continue as …</Button>" }],
      antiPatterns: [{ scenario: "Five or more cards.", reason: "They stop fitting on a phone and comparing gets hard.", alternative: "ChoiceChips or a list." }],
    },
  },

  sources: ["Wonder: Onboarding Role Choice", "docs/context.md"],
} satisfies ComponentMeta;
