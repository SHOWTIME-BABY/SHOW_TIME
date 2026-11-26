import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Command",
    layer: "primitive",
    category: "organisms",
    type: "input",
    description: "Searchable list (cmdk). Inside a Popover it is the combobox for long lists; on its own, a command palette.",
    path: "src/components/ui/command.tsx",
    exports: ["Command", "CommandInput", "CommandList", "CommandEmpty", "CommandGroup", "CommandItem", "CommandSeparator", "CommandDialog"],
    story: "Primitives/Command",
  },

  props: {
    label: { type: "string", description: "The search's accessible name (cmdk renders it as a hidden label). Required when there's no visible label." },
    "CommandItem.onSelect": { type: "(value: string) => void", description: "Called when an item is picked." },
    "CommandInput.placeholder": { type: "string", description: "'Search a genre…'" },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeParentOf: ["CommandInput", "CommandList > CommandEmpty, CommandGroup > CommandItem"],
    commonPartners: ["Popover (combobox)"],
    triggers: ["CommandItem onSelect"],
    role: "combobox input controlling a listbox of options.",
    keyboardSupport: "Type to filter; ↑/↓ move; Enter picks.",
    screenReader: "Announces the active option as you move; empty state is read when nothing matches.",
  },

  tokens: { color: { background: "bg-popover", "item-active": "data-[selected=true]:bg-accent" }, radius: { box: "rounded-md" } },

  aiHints: {
    priority: "medium",
    keywords: ["combobox", "search", "autocomplete", "select", "picker", "command"],
    selectionCriteria: {
      "Pick from a long list (equipment models, cities)": "Popover + Command.",
      "Pick from a short list everyone should see": "ChoiceChips.",
      "Artist filters with many tags": "react-select (decided stack).",
    },
    usage: {
      useCases: ["Equipment model picker", "City picker"],
      commonPatterns: [{ name: "Combobox", composition: "Popover > PopoverContent > Command(CommandInput, CommandList(CommandEmpty, CommandGroup > CommandItem…))" }],
      antiPatterns: [
        { scenario: "Naming the search with aria-label on CommandInput.", reason: "cmdk points the input at its own hidden label, which overrides aria-label, so the box ends up with no name.", alternative: "Pass label=\"…\" to <Command>." },
        { scenario: "Command for the venue's equipment ticks.", reason: "Benchmark decision: grouped checkboxes per category, quicker to review than to search.", alternative: "Checkbox groups (add shadcn Checkbox with the Your stage step)." },
      ],
    },
  },

  sources: ["~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1", "docs/roadmap.md (react-select for tag pickers)"],
} satisfies ComponentMeta;
