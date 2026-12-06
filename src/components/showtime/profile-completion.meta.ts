import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ProfileCompletion",
    layer: "showtime",
    category: "molecules",
    type: "display",
    description: "How far a profile is filled in: a title with the percentage, a thin bar, and what to add next. Under the section list of the venue and artist profile editors.",
    path: "src/components/showtime/profile-completion.tsx",
    exports: ["ProfileCompletion"],
    story: "Showtime/ProfileCompletion",
    wonder: ["Venue Desktop Profile Edit (completion card)", "Artist Profile Edit (completion card)"],
  },

  props: {
    percent: { type: "number", required: true, description: "0 to 100; rounded and clamped." },
    label: { type: "string", required: true, description: "'Profile 60% complete', translated; also the progress bar's name." },
    hint: { type: "string", required: true, description: "What to fill in next, or that the profile is complete." },
    className: { type: "string", description: "Layout only." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["SectionNav right above it, in the editor's left column"],
    role: "A card with a progressbar (valuenow 0–100) named by the title.",
    keyboardSupport: "None.",
    screenReader: "The title, then 'progress bar, 60%', then the hint.",
  },

  tokens: {
    color: { card: "bg-card", fill: "bg-primary", track: "bg-secondary", hint: "text-muted-foreground" },
    spacing: { card: "p-inset-md", gap: "gap-sm" },
    typography: { title: "text-label", weight: "font-title", hint: "text-caption" },
    radius: { card: "rounded-card", bar: "rounded-full" },
  },

  aiHints: {
    priority: "low",
    keywords: ["profile completion", "progress", "percent complete", "completeness", "progress bar"],
    selectionCriteria: {
      "How much of a profile is filled in, sections done in any order": "ProfileCompletion.",
      "Where you are in a step-by-step setup": "Not this: StepProgress (phone) or StepList (desktop).",
    },
    usage: {
      useCases: ["Venue profile editor", "Artist profile editor"],
      commonPatterns: [{ name: "Editor left column", composition: "<SectionNav items={…} /> then <ProfileCompletion percent={60} label='Profile 60% complete' hint='Add photos of the stage' />" }],
      antiPatterns: [
        { scenario: "Drawing the bar by hand in an editor (a span with style width).", reason: "The venue and artist editors had two copies that could drift (audit, 6 Dec 2026).", alternative: "ProfileCompletion." },
      ],
    },
  },

  sources: ["Wonder: Venue Desktop Profile Edit", "Design-system audit, 6 Dec 2026"],
} satisfies ComponentMeta;
