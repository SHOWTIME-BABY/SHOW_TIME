import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "DropdownMenu",
    layer: "primitive",
    category: "molecules",
    type: "navigation",
    description: "Menu of actions behind a trigger (Radix), usually the '…' button on a row or card.",
    path: "src/components/ui/dropdown-menu.tsx",
    exports: ["DropdownMenu", "DropdownMenuTrigger", "DropdownMenuContent", "DropdownMenuItem", "DropdownMenuSeparator", "DropdownMenuLabel"],
    story: "Primitives/DropdownMenu",
  },

  props: { "DropdownMenuItem.variant": { type: '"default" | "destructive"', default: "default", description: "destructive for Cancel the Call, Remove." } },

  variants: {
    axes: { itemVariant: ["default", "destructive"] },
    purpose: {
      "itemVariant.default": "Ordinary actions: Edit, Duplicate.",
      "itemVariant.destructive": "Removes or cancels; put it last, after a separator, and confirm in a Dialog.",
    },
  },

  relationships: {
    mustBeParentOf: ["DropdownMenuTrigger", "DropdownMenuContent > DropdownMenuItem"],
    commonPartners: ["Button variant=ghost size=icon (trigger, with aria-label)", "Dialog (to confirm destructive items)"],
    role: "role=\"menu\" with menuitems; portal on <body>.",
    keyboardSupport: "Enter/Space/↓ opens; arrows move; type-ahead; Escape closes and returns focus.",
    screenReader: "Trigger exposes aria-haspopup and aria-expanded; items read as menu items.",
  },

  tokens: {
    color: { background: "bg-popover", "item-focus": "focus:bg-accent", destructive: "data-[variant=destructive]:text-destructive" },
    radius: { box: "rounded-md" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["menu", "more", "kebab", "actions", "overflow", "…"],
    selectionCriteria: {
      "Secondary actions on a Call row or card": "DropdownMenu on a ghost icon Button.",
      "Choosing a value in a form": "Not a menu: ChoiceChips or a Command combobox.",
    },
    usage: {
      useCases: ["Call row actions (Edit, Duplicate, Cancel the Call)"],
      commonPatterns: [{ name: "Row actions", composition: "DropdownMenu > Trigger asChild(Button ghost icon aria-label=\"More\") + Content(Item…, Separator, Item variant=destructive)" }],
      antiPatterns: [
        { scenario: "The main action of a screen hidden in a menu.", reason: "Main actions must be visible.", alternative: "A Button; menu for the secondary ones." },
        { scenario: "A destructive item that acts immediately.", reason: "Cancelling a Call affects artists who applied.", alternative: "Open a confirmation Dialog." },
      ],
    },
  },

  sources: ["Wonder: Venue Desktop Calendar List (More Button)"],
} satisfies ComponentMeta;
