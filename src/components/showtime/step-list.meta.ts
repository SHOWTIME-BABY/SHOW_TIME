import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "StepList",
    layer: "showtime",
    category: "molecules",
    type: "navigation",
    description: "The numbered list of steps on the left of a long setup: done steps tick and link back, the current one is highlighted.",
    path: "src/components/showtime/step-list.tsx",
    exports: ["StepList", "Step"],
    story: "Showtime/StepList",
    wonder: ["Venue Onboarding Basics", "Venue Onboarding Photos", "Venue Onboarding Review"],
  },

  props: {
    steps: { type: "{ title: string; description?: string; href?: string }[]", required: true, description: "In order. href lets done steps link back." },
    current: { type: "number", required: true, description: "0-based index of the step on screen; earlier steps count as done." },
    "aria-label": { type: "string", required: true, description: "Names the navigation ('Venue setup' / 'Création du lieu')." },
    className: { type: "string", description: "Layout only." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeChildOf: ["OnboardingShell (or another setup layout's side rail)"],
    commonPartners: ["OnboardingShell", "Save & exit link"],
    role: "<nav> with an ordered list; the current step has aria-current=\"step\".",
    keyboardSupport: "Done steps with href are links (Tab, Enter). Current and later steps are not focusable.",
    screenReader: "Announces the nav name, the list length, each step title, and 'current step' on the current one. The number/tick circle is aria-hidden.",
  },

  tokens: {
    color: {
      "current-bg": "bg-secondary",
      "current-number": "bg-primary",
      "current-number-text": "text-primary-foreground",
      "done-number": "border-primary",
      "upcoming-text": "text-muted-foreground",
      hover: "hover:bg-overlay-hover",
    },
    spacing: { "step-gap": "gap-xs" },
    typography: { title: "text-label", description: "text-caption", "current-weight": "font-title" },
    radius: { row: "rounded-card", number: "rounded-full" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["steps", "stepper", "wizard", "progress", "onboarding", "setup", "save and exit"],
    selectionCriteria: {
      "Desktop setup split into named sections": "StepList inside OnboardingShell.",
      "Phone flow with one question per screen (artist onboarding)": "Not this component: a progress bar or 'Step 2 of 6' line (artist onboarding design).",
      "Switching between views of the same data": "Not this component: Tabs.",
    },
    usage: {
      useCases: ["Venue onboarding (Basics, Photos, Your stage, Review & publish)"],
      commonPatterns: [{ name: "Setup rail", composition: "OnboardingShell renders it with the copy's steps and current index." }],
      antiPatterns: [
        { scenario: "Making later steps clickable to jump ahead.", reason: "Each step saves on its own and later steps rely on earlier answers (benchmark venues.md §1).", alternative: "Only done steps link back; Continue moves forward." },
        { scenario: "Using StepList as page tabs.", reason: "It shows progress through a sequence, not peer views.", alternative: "Tabs." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1 (Zillow, Airtasker)", "docs/context.md (23 Nov 2026: onboarding)"],
} satisfies ComponentMeta;
