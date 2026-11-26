import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Popover",
    layer: "primitive",
    category: "molecules",
    type: "container",
    description: "Small floating panel anchored to a trigger (Radix). Holds a hint, a short form, or a Command list (combobox).",
    path: "src/components/ui/popover.tsx",
    exports: ["Popover", "PopoverTrigger", "PopoverContent"],
    story: "Primitives/Popover",
  },

  props: { "PopoverContent.align": { type: '"start" | "center" | "end"', default: "center", description: "Alignment to the trigger." } },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeParentOf: ["PopoverTrigger", "PopoverContent"],
    commonPartners: ["Command (combobox)", "Button (trigger)"],
    role: "Non-modal dialog anchored to its trigger; portal on <body>.",
    keyboardSupport: "Trigger toggles; Escape closes and returns focus; Tab moves through its content.",
    screenReader: "Trigger exposes aria-expanded; content follows in the reading order when open.",
  },

  tokens: {
    color: { background: "bg-popover", text: "text-popover-foreground", border: "border-border" },
    radius: { box: "rounded-md" },
    motion: { enter: "data-[state=open]:animate-in" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["popover", "dropdown panel", "combobox", "tooltip-like", "picker"],
    selectionCriteria: {
      "Pick one item from a long searchable list": "Popover + Command (combobox).",
      "A list of actions": "DropdownMenu instead.",
      "A decision that blocks the page": "Dialog instead.",
    },
    usage: {
      useCases: ["Equipment model picker", "City picker", "'Why this?' hint next to a field"],
      commonPatterns: [{ name: "Combobox", composition: "Popover > PopoverTrigger asChild(Button outline) + PopoverContent > Command(CommandInput, CommandList > CommandItem…)" }],
      antiPatterns: [
        { scenario: "PopoverContent without a name.", reason: "It is a dialog for screen readers and must be named.", alternative: "aria-labelledby pointing at PopoverTitle's id, or aria-label." },
        { scenario: "Menu of actions built with Popover + Buttons.", reason: "Loses menu keyboard behaviour and roles.", alternative: "DropdownMenu." },
      ],
    },
  },

  sources: ["docs/roadmap.md (Designing against shadcn/ui)"],
} satisfies ComponentMeta;
