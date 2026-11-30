import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "StepProgress",
    layer: "showtime",
    category: "atoms",
    type: "display",
    description: "Where you are in a short phone setup, one question per screen: one segment per step, filled up to the current one, with '1 of 5' under it.",
    path: "src/components/showtime/step-progress.tsx",
    exports: ["StepProgress"],
    story: "Showtime/StepProgress",
    wonder: ["Onboarding Artist Act (progress segments)"],
  },

  props: {
    current: { type: "number", required: true, description: "1-based." },
    total: { type: "number", required: true, description: "Steps in all." },
    label: { type: "string", required: true, description: "'1 of 5', translated; also the progressbar's name." },
    className: { type: "string", description: "Layout only." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["One question per screen with a sticky main button"],
    role: "progressbar with valuenow / valuemax; the segments and the caption are decorative.",
    keyboardSupport: "None.",
    screenReader: "'1 of 5, progress bar'.",
  },

  tokens: {
    color: { done: "bg-primary", todo: "bg-secondary", label: "text-muted-foreground" },
    typography: { label: "text-caption", weight: "font-title" },
    spacing: { segments: "gap-1.5" },
  },

  aiHints: {
    priority: "low",
    keywords: ["progress", "stepper", "steps", "onboarding progress", "segmented bar"],
    selectionCriteria: {
      "A short setup on the phone, one question per screen": "StepProgress.",
      "A long desktop setup with named steps": "Not this: StepList.",
      "Sections done in any order": "Not this: SectionNav.",
    },
    usage: {
      useCases: ["Artist onboarding"],
      commonPatterns: [{ name: "Top of a step", composition: "<StepProgress current={2} total={5} label='2 of 5' /> then the question as h1" }],
      antiPatterns: [{ scenario: "More than about 7 steps.", reason: "Segments get too thin to read and the setup feels long.", alternative: "Group the questions, or use StepList on desktop." }],
    },
  },

  sources: ["Wonder: Onboarding Artist Act", "Mobbin benchmark artists.md §1"],
} satisfies ComponentMeta;
