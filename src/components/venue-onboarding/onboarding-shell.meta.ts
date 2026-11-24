import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "OnboardingShell",
    layer: "screen-part",
    category: "organisms",
    type: "container",
    description: "Layout of every venue onboarding step: wordmark, StepList and 'Save & exit' on the left (desktop) or a top bar (phone), the step count, then the step's form.",
    path: "src/components/venue-onboarding/onboarding-shell.tsx",
    exports: ["OnboardingShell"],
    story: "Screens/Venue onboarding/Basics",
    wonder: ["Venue Onboarding Basics", "Venue Onboarding Photos", "Venue Onboarding Review"],
  },

  props: {
    copy: { type: "VenueOnboardingCopy", required: true, description: "venueOnboardingCopy(lang) from src/i18n/app/venue-onboarding.ts." },
    current: { type: "number", required: true, description: "0-based index of the step on screen." },
    stepHrefs: { type: "string[]", description: "URL of each step, so done steps link back." },
    saveAndExitHref: { type: "string", required: true, description: "Where 'Save & exit' goes (the venue's home once it exists)." },
    aside: { type: "ReactNode", description: "Optional panel beside the step from xl up (PhotoTips), after it on narrower screens." },
    children: { type: "ReactNode", required: true, description: "The step: a heading (h1), intro, form, then the Continue button." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeParentOf: ["One step component (BasicsStep, …) whose first heading is the page's h1, whose root is `flex flex-1 flex-col`, and whose buttons sit in <StepActions> (./step-actions.tsx)"],
    commonPartners: ["StepList (inside)", "Field", "ChoiceChips", "Button size=lg (Continue)"],
    role: "Page layout: <aside> rail with <nav>, <header> on phones, <main> with the step.",
    keyboardSupport: "Save & exit is a link; StepList's done steps are links.",
    screenReader: "The wordmark has a hidden 'Showtime' name; 'Step 1 of 4' is read before the step's h1.",
  },

  tokens: {
    color: { rail: "border-border", wordmark: "text-primary", "step-count": "text-muted-foreground", "save-exit": "text-muted-foreground" },
    spacing: { "phone-inset": "px-inset-md", "form-gap": "gap-6" },
    typography: { "step-count": "text-caption", wordmark: "text-display-sm", "save-exit": "text-label" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["onboarding", "venue setup", "wizard", "layout", "save and exit", "steps"],
    selectionCriteria: {
      "Building the next venue onboarding step (Photos, Your stage, Review)": "Wrap the step in OnboardingShell with current=1,2,3.",
      "Artist onboarding": "Not this layout: artists get one question per screen on a phone (docs/context.md, 23 Nov 2026).",
    },
    usage: {
      useCases: ["Venue onboarding steps 1 to 4"],
      commonPatterns: [{ name: "A step page", composition: "<OnboardingShell copy={copy} current={1} saveAndExitHref=…><PhotosStep copy={copy} … /></OnboardingShell>" }],
      antiPatterns: [
        { scenario: "A step's buttons placed right after its content.", reason: "Their height then changes with the content, so the main action jumps from step to step (Mía, design review round 5, 24 Nov 2026).", alternative: "Put them in <StepActions>: bottom of the page, stuck to the bottom of the screen on long steps. Notes go above the button, not below, so every main button lines up." },
        { scenario: "Hiding 'Save & exit' on some steps.", reason: "Venue managers set up between other tasks; leaving must always be possible (benchmark venues.md §1).", alternative: "Keep the shell's link on every step." },
        { scenario: "Hard-coding English text in a step.", reason: "Every screen is French and English.", alternative: "Add keys to src/i18n/app/venue-onboarding.ts (both languages)." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1", "docs/context.md (23 Nov 2026: onboarding)"],
} satisfies ComponentMeta;
