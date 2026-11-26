import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Notice",
    layer: "showtime",
    category: "molecules",
    type: "display",
    description: "A short message in the flow of a screen: a warning before acting, what just happened, or the mode the screen is in. Icon by tone, optional action on the right.",
    path: "src/components/showtime/notice.tsx",
    exports: ["Notice", "NoticeTone"],
    story: "Showtime/Notice",
  },

  props: {
    tone: { type: '"neutral" | "info" | "success" | "warning"', description: "Default neutral." },
    role: { type: '"status" | "alert"', description: "status for something that just happened or a mode; alert when it blocks the next step; none for a fact present on load." },
    icon: { type: "ReactNode | false", description: "Replaces the tone's icon, or false for none." },
    action: { type: "ReactNode", description: "A small button or link on the right." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { tone: ["neutral", "info", "success", "warning"] },
    purpose: {
      "tone.neutral": "A fact about the state (the night was cancelled, you dropped out).",
      "tone.info": "The screen is in a mode (seeing the profile as a venue).",
      "tone.success": "Something the person just did worked (you're on the bill).",
      "tone.warning": "Read before acting (gear missing, the bill is full).",
    },
  },

  relationships: {
    commonPartners: ["SectionHeading", "Button (size sm) as action"],
    role: "A box with a paragraph; the role prop makes it a live region when needed.",
    keyboardSupport: "Only the action is focusable.",
    screenReader: "Icons are hidden; the text says everything. A message that appears later must sit in a live region that was already on the page.",
  },

  tokens: {
    color: { "warning-border": "border-warning/40", "warning-bg": "bg-warning/10", "warning-icon": "text-warning", "success-border": "border-success/40", "success-bg": "bg-success/10", "info-border": "border-primary/40", "info-bg": "bg-primary/10", neutral: "bg-secondary" },
    spacing: { inset: "px-4", "inset-y": "py-3", gap: "gap-2" },
    typography: { text: "text-label" },
    radius: { box: "rounded-card" },
  },

  aiHints: {
    priority: "high",
    keywords: ["banner", "alert", "callout", "warning", "message", "inline notification", "status message"],
    selectionCriteria: {
      "Something to know before pressing the main button": "tone warning.",
      "Confirmation after an action, on the same screen": "tone success, inside a mounted role=status region.",
      "An error on one field": "Not this: Field's error.",
    },
    usage: {
      useCases: ["Missing gear on the Apply sheet and Gig page", "Full bill in Confirm an act", "Done message on Applications", "See as a venue", "Cancelled / dropped out Gig page"],
      commonPatterns: [{ name: "Mode banner", composition: "<Notice tone='info' role='status' action={<Button size='sm' variant='outline'>Back</Button>}>…</Notice>" }],
      antiPatterns: [
        { scenario: "Two notices stacked.", reason: "The second one gets skipped.", alternative: "Merge them into one sentence, or keep the most important." },
        { scenario: "Mounting <Notice role='status'> only once the message exists.", reason: "Screen readers miss live regions that appear with their text.", alternative: "Keep an empty role=status wrapper on the page and render Notice inside it." },
      ],
    },
  },

  sources: ["Cleanup pass, docs/context.md 26 Nov 2026"],
} satisfies ComponentMeta;
