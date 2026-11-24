import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Dialog",
    layer: "primitive",
    category: "organisms",
    type: "container",
    description: "Modal window centred on screen (Radix). For a short decision that needs the full context of the screen behind it.",
    path: "src/components/ui/dialog.tsx",
    exports: ["Dialog", "DialogTrigger", "DialogContent", "DialogHeader", "DialogTitle", "DialogDescription", "DialogFooter", "DialogClose"],
    story: "Primitives/Dialog",
    wonder: ["Venue Desktop Confirm Act", "Confirm Dialog Waiting On Artist", "Confirm Dialog Lineup Full"],
  },

  props: {
    open: { type: "boolean", description: "Controlled open state (with onOpenChange)." },
    "DialogContent.showCloseButton": { type: "boolean", default: "true", description: "The × in the corner." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeParentOf: ["DialogContent > DialogHeader > DialogTitle (required) + DialogDescription"],
    commonPartners: ["Button (default + ghost in DialogFooter)"],
    triggers: ["onOpenChange"],
    exposesState: ["open"],
    role: "role=\"dialog\", aria-modal; named by DialogTitle, described by DialogDescription. Renders in a portal on <body>.",
    keyboardSupport: "Focus moves inside and is trapped; Escape closes; focus returns to the trigger.",
    screenReader: "Announces the title and description on open; the page behind is hidden from the reader.",
  },

  tokens: {
    color: { background: "bg-background", border: "border-border" },
    radius: { box: "rounded-lg" },
    motion: { enter: "data-[state=open]:animate-in", exit: "data-[state=closed]:animate-out" },
  },

  aiHints: {
    priority: "high",
    keywords: ["dialog", "modal", "confirm", "popup", "confirmation"],
    selectionCriteria: {
      "Confirm an act (shows the bill and what's left)": "Dialog with the lineup summary (Wonder: Venue Desktop Confirm Act).",
      "A form or a long review on a phone": "Sheet instead.",
      "A small hint on hover/click": "Popover instead.",
    },
    usage: {
      useCases: ["Confirm an act", "Cancel a Call", "Discard unsaved changes"],
      commonPatterns: [
        { name: "Confirmation", composition: "Dialog > DialogContent > DialogHeader(DialogTitle + DialogDescription) + DialogFooter(DialogClose asChild Button ghost, Button default)" },
      ],
      antiPatterns: [
        { scenario: "Dialog without DialogTitle.", reason: "No accessible name; Radix warns and axe fails.", alternative: "Always a DialogTitle (visually hidden if the design has none)." },
        { scenario: "Confirming over capacity ('Confirm' when the lineup is full).", reason: "Benchmark decision: block it and offer the fix.", alternative: "Show 'Raise acts wanted to 4?' as the action (Wonder: Confirm Dialog Lineup Full)." },
        { scenario: "Long multi-field forms in a Dialog.", reason: "Cramped on phones and hides the context.", alternative: "Sheet, or a page." },
        { scenario: "Testing it right after open or close.", reason: "It animates in and out (tw-animate-css).", alternative: "waitFor in play functions." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §5 and top 10 #9"],
} satisfies ComponentMeta;
