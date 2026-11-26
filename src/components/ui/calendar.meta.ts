import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Calendar",
    layer: "primitive",
    category: "organisms",
    type: "input",
    description: "shadcn/ui Calendar (react-day-picker): pick one day, several days or a range in a month grid. For date fields, not for the venue's booking calendar.",
    path: "src/components/ui/calendar.tsx",
    exports: ["Calendar"],
    story: "Primitives/Calendar",
  },

  props: {
    mode: { type: '"single" | "multiple" | "range"', description: "multiple for Post a Call (one Call per day)." },
    selected: { type: "Date | Date[] | DateRange", description: "Controlled selection." },
    onSelect: { type: "(value) => void", description: "New selection." },
    disabled: { type: "Matcher", description: "e.g. { before: today } so past days can't be picked." },
    modifiers: { type: "Record<string, Matcher>", description: "Mark days (hasCall) and style them with modifiersClassNames." },
    locale: { type: "date-fns Locale", description: "fr for French month and day names, Monday first." },
  },

  variants: {
    axes: { mode: ["single", "multiple", "range"] },
    purpose: {
      "mode.single": "One date field (a deadline).",
      "mode.multiple": "Several separate days (Post a Call).",
      "mode.range": "Not used yet.",
    },
  },

  relationships: {
    commonPartners: ["Popover (as a date field)", "the selected days listed as removable chips"],
    role: "A grid of day buttons with the month as caption.",
    keyboardSupport: "Arrows move between days, PageUp/PageDown change month, Enter/Space selects.",
    screenReader: "Each day is announced with its full date and whether it's selected.",
  },

  tokens: { color: { selected: "bg-primary", "selected-text": "text-primary-foreground", today: "bg-accent", outside: "text-muted-foreground" }, radius: { day: "rounded-md" } },

  aiHints: {
    priority: "medium",
    keywords: ["calendar", "date picker", "dates", "day", "month"],
    selectionCriteria: {
      "Picking dates in a form": "Calendar (inline, or in a Popover for a single date).",
      "The venue's calendar of Calls (month view, list)": "Not this: FullCalendar (decided stack).",
    },
    usage: {
      useCases: ["Post a Call dates", "Pick a date for the application deadline"],
      commonPatterns: [{ name: "Multi-day picker", composition: "<Calendar mode=\"multiple\" selected={dates} onSelect={setDates} disabled={{ before: today }} modifiers={{ hasCall }} /> + chips of the picked days." }],
      antiPatterns: [
        { scenario: "No locale prop.", reason: "react-day-picker's default US labels ('December 4th') fail the label-in-name accessibility check and aren't how French or British users read dates.", alternative: "locale={enGB} or locale={fr}, from the page language." },
        { scenario: "Using it as the venue's booking calendar.", reason: "Roadmap: FullCalendar for the calendar screens, shadcn Calendar for simple date fields only.", alternative: "FullCalendar." },
        { scenario: "English month names on the French screen.", reason: "Dates must follow the UI language.", alternative: "Pass locale={fr} from date-fns." },
      ],
    },
  },

  sources: ["docs/roadmap.md (FullCalendar vs date-picker Calendar)", "~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §2"],
} satisfies ComponentMeta;
