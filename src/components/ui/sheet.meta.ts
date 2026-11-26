import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Sheet",
    layer: "primitive",
    category: "organisms",
    type: "container",
    description: "Panel that slides in from an edge (Radix Dialog). For a task done without leaving the page: apply to a Call, review applicants one by one.",
    path: "src/components/ui/sheet.tsx",
    exports: ["Sheet", "SheetTrigger", "SheetContent", "SheetHeader", "SheetTitle", "SheetDescription", "SheetFooter", "SheetClose"],
    story: "Primitives/Sheet",
    wonder: ["Artist Apply Sheet", "Artist Drop Out Sheet"],
  },

  props: {
    "SheetContent.side": { type: '"top" | "right" | "bottom" | "left"', default: "right", description: "bottom on phones, right on desktop." },
    "SheetContent.showCloseButton": { type: "boolean", default: "true", description: "The × in the corner." },
  },

  variants: {
    axes: { side: ["top", "right", "bottom", "left"] },
    purpose: {
      "side.right": "Desktop: review panel, gear detail, notifications.",
      "side.bottom": "Phone: apply sheet, drop-out sheet.",
      "side.left": "Not used yet.",
      "side.top": "Not used yet.",
    },
  },

  relationships: {
    mustBeParentOf: ["SheetContent > SheetHeader > SheetTitle (required)"],
    commonPartners: ["Field", "Button size=lg in SheetFooter"],
    exposesState: ["open"],
    role: "role=\"dialog\" (modal); named by SheetTitle. Portal on <body>.",
    keyboardSupport: "Focus trapped inside; Escape closes; focus returns to the trigger.",
    screenReader: "Announces the title on open.",
  },

  tokens: {
    color: { background: "bg-background", border: "border-border" },
    motion: { enter: "data-[state=open]:animate-in", exit: "data-[state=closed]:animate-out" },
  },

  aiHints: {
    priority: "high",
    keywords: ["sheet", "drawer", "panel", "side panel", "bottom sheet", "apply"],
    selectionCriteria: {
      "Applying to a Call (artist, phone)": "side=bottom.",
      "Reviewing applicants one at a time (venue, desktop)": "side=right, with previous/next (benchmark top 10 #8).",
      "Short yes/no confirmation": "Dialog instead.",
    },
    usage: {
      useCases: ["Apply sheet", "Applicant review", "Drop-out", "Gear detail"],
      commonPatterns: [{ name: "Form sheet", composition: "Sheet > SheetContent side=… > SheetHeader(SheetTitle, SheetDescription) + Fields + SheetFooter(Button size=lg)" }],
      antiPatterns: [
        { scenario: "A whole multi-step flow inside a Sheet.", reason: "No room for progress and Save & exit.", alternative: "A page with OnboardingShell or similar." },
        { scenario: "Sheet without SheetTitle.", reason: "No accessible name.", alternative: "Always a SheetTitle." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §4 and top 10 #8"],
} satisfies ComponentMeta;
