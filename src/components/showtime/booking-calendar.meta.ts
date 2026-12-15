import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "BookingCalendar",
    layer: "showtime",
    category: "organisms",
    type: "interactive",
    description: "The venue's month of Calls on FullCalendar's day grid: each day is one button named with its Call (title, doors, count line, new applications); open Calls show as a dashed amber chip, complete lineups as a solid pink one, with a legend. Cancelled Calls are left out.",
    path: "src/components/showtime/booking-calendar.tsx",
    exports: ["BookingCalendar", "CalendarCall", "BookingCalendarCopy"],
    story: "Showtime/BookingCalendar",
    wonder: ["Venue Desktop Calendar (Month Grid)", "Venue Calendar Month"],
  },

  props: {
    copy: { type: "BookingCalendarCopy", required: true, description: "venueCalendarCopy(lang).calendar." },
    lang: { type: "Locale", required: true, description: "Week starts on Monday in both; French day and month names." },
    calls: { type: "CalendarCall[]", required: true, description: "One per day at most. Cancelled ones are dropped." },
    month: { type: '"YYYY-MM"', required: true, description: "Controlled: the screen's header moves it." },
    today: { type: '"YYYY-MM-DD"', required: true, description: "From the server; ringed." },
    selected: { type: '"YYYY-MM-DD"', description: "The day open beside the grid (aria-pressed)." },
    onSelect: { type: "(date: string) => void", required: true, description: "Any day, with or without a Call." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { call: ["none", "open", "complete"], screen: ["desktop", "phone"] },
    purpose: {
      "call.none": "Empty day: selecting it offers Post a Call.",
      "call.open": "open or partially_filled: dashed amber chip, doors + count.",
      "call.complete": "filled: solid pink chip.",
      "screen.desktop": "Doors time and '4 new' on the day.",
      "screen.phone": "Count only and a dot (Wonder: Venue Calendar Month).",
    },
  },

  relationships: {
    requires: ["@fullcalendar/react 6 + daygrid (roadmap: not hand-rolled)"],
    commonPartners: ["VenueCalendar's day panel", "StatusBadge"],
    role: "A table of days; each day is a toggle button (aria-pressed when selected).",
    keyboardSupport: "Tab moves through days, Enter / Space selects. No arrow-key grid navigation (FullCalendar doesn't provide it).",
    screenReader: "Each day reads 'Tuesday 15 September, Indie concert, doors 20:00, 1 of 3 acts confirmed, 4 new applications'; chips are hidden copies of that.",
  },

  tokens: {
    color: { open: "border-status-availability-open", "open-text": "text-status-availability-open", complete: "bg-primary", "complete-text": "text-primary-foreground", selected: "bg-secondary", hover: "bg-overlay-hover" },
    typography: { day: "text-label", chip: "text-caption", "chip-weight": "font-title" },
    radius: { chip: "rounded-sm", grid: "rounded-card" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["calendar", "month view", "schedule", "bookings", "venue calendar", "fullcalendar"],
    selectionCriteria: {
      "The venue's month of Calls": "BookingCalendar.",
      "Picking dates in a form (Post a Call, a deadline)": "Not this: the Calendar primitive.",
      "The artist's calendar of open Calls": "Not this: a view of the feed with its own dots (decision 17 Nov 2026).",
    },
    usage: {
      useCases: ["Venue Calendar (landing page)"],
      commonPatterns: [{ name: "Month + day panel", composition: "grid lg:grid-cols-[1fr_20rem]: <BookingCalendar …/> beside the selected day's Call" }],
      antiPatterns: [
        { scenario: "Colour alone tells open from complete.", reason: "WCAG 1.4.1; the benchmark asks for a legend (HoneyBook).", alternative: "Dashed vs solid fill, plus the legend this component renders." },
        { scenario: "Showing cancelled Calls on the month.", reason: "They aren't something the venue acts on (decision 18 Nov 2026).", alternative: "The List view's Cancelled tab." },
        { scenario: "FullCalendar's own toolbar.", reason: "The screen header owns month navigation and the Month / List switch.", alternative: "headerToolbar stays false; move `month` from the header." },
      ],
    },
  },

  sources: ["Wonder: Venue Desktop Calendar", "Mobbin benchmark venues.md §3", "docs/roadmap.md (FullCalendar)", "docs/context.md"],
} satisfies ComponentMeta;
