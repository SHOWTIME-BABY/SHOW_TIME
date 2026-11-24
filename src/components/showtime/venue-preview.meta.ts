import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "VenuePreview",
    layer: "showtime",
    category: "organisms",
    type: "display",
    description:
      "A venue's profile in short, as artists see it on a phone: cover photo, name, details line, description, and what's on stage (exact models where given).",
    path: "src/components/showtime/venue-preview.tsx",
    exports: ["VenuePreview", "VenuePreviewData"],
    story: "Showtime/VenuePreview",
    wonder: ["Venue Onboarding Review (right column)", "Artist Venue Profile (the full version)"],
  },

  props: {
    venue: {
      type: "{ name; details; description?; coverSrc?; onStage: string[] }",
      required: true,
      description: "details is already joined and translated ('Bar · Paris 12e · 250 capacity'); onStage is one line per ticked item, summarizeGear() when it has details.",
    },
    copy: { type: "{ label; onStage; more; noPhoto }", required: true, description: "label names the preview for screen readers; more uses '{n}'." },
    maxOnStage: { type: "number", default: "5", description: "Lines before '+N more'." },
  },

  variants: {
    axes: { cover: ["photo", "none"] },
    purpose: {
      "cover.photo": "The first of venue_profiles.photos.",
      "cover.none": "No photos yet: a plain block says so, so the venue sees the gap.",
    },
  },

  relationships: {
    commonPartners: ["ReviewStep (venue onboarding)", "venue profile edit (live preview, later)"],
    role: "<figure> named by copy.label; the cover image is decorative (alt=\"\"), the text carries the content.",
    keyboardSupport: "None: display only.",
    screenReader: "Reads as a figure 'Preview: your profile as artists see it', then the name, details, description and the on-stage list.",
  },

  tokens: {
    color: { frame: "border-secondary", details: "text-muted-foreground", "no-photo": "bg-secondary" },
    spacing: { inset: "p-inset-md", lines: "gap-xs" },
    typography: { name: "text-title-sm", details: "text-caption", description: "text-label", "on-stage": "text-caption" },
    radius: { frame: "rounded-card" },
  },

  aiHints: {
    priority: "low",
    keywords: ["venue preview", "profile preview", "as artists see it", "phone preview"],
    selectionCriteria: {
      "Showing a venue what its profile looks like while it edits": "VenuePreview, phone width (max-w-80 or a 280px aside).",
      "The real venue profile page artists open": "Not this: the full Artist Venue Profile screen (not built yet).",
    },
    usage: {
      useCases: ["Venue onboarding, Review & publish"],
      commonPatterns: [{ name: "Beside a step", composition: "OnboardingShell aside={<div className=\"hidden xl:block\"><ReviewPreview …/></div>}, plus an inline copy below xl." }],
      antiPatterns: [
        { scenario: "Stretching it to full width.", reason: "It stands for a phone screen; wide, the cover photo takes over the page.", alternative: "Keep it at phone width (max-w-80)." },
        { scenario: "Listing every ticked item.", reason: "Artists skim; the full list is on the profile.", alternative: "maxOnStage (5) and '+N more'." },
      ],
    },
  },

  sources: ["Wonder: Venue Onboarding Review", "docs/data-model.md (VenueProfile)"],
} satisfies ComponentMeta;
