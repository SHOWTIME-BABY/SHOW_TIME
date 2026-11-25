import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BellIcon, CalendarIcon, ChevronDownIcon } from "lucide-react";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { ReviewRound, type Proposal } from "../review-round";

// Round 2 (25 Nov 2026): the artist feed. Two places where the Wonder screens and the benchmark
// (artists.md §2) disagree.
// Decisions (25 Nov): 1. Keep the calendar, as decided on 17 Nov (docs/context.md): useful to
// browse dates when planning a tour. Built as "View calendar" / "View feed". 2. Chips everywhere.

const chips = [
  { value: "following", label: "Following" },
  { value: "nearby", label: "Nearby" },
  { value: "week", label: "This week" },
  { value: "indie", label: "Indie" },
];

function TopRow({ calendar }: { calendar?: boolean }) {
  return (
    <div className="flex w-90 items-center justify-between gap-md">
      <span className="flex items-center gap-1 text-title-sm font-title">
        Paris <ChevronDownIcon aria-hidden className="size-4" />
      </span>
      <span className="flex items-center gap-md">
        {calendar ? (
          <span className="flex items-center gap-1.5 text-label text-muted-foreground">
            <CalendarIcon aria-hidden className="size-4" /> View calendar
          </span>
        ) : null}
        <span className="flex size-10 items-center justify-center rounded-full border">
          <BellIcon aria-hidden className="size-4.5" />
        </span>
      </span>
    </div>
  );
}

function Sidebar() {
  return (
    <div className="flex w-56 flex-col gap-md text-label">
      <p className="text-title-sm font-title">Paris ▾</p>
      <div className="flex flex-col gap-1">
        <p className="text-caption text-muted-foreground uppercase">When</p>
        <p>● This week</p>
        <p className="text-muted-foreground">○ This month</p>
        <p className="text-muted-foreground">○ Pick dates</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-caption text-muted-foreground uppercase">Genres</p>
        <p>● Indie ● Post-punk ● Rock</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-caption text-muted-foreground uppercase">Pay</p>
        <p className="text-muted-foreground">○ Fixed rate ○ Door split</p>
      </div>
      <p className="text-muted-foreground">○ Only venues I follow</p>
      <p className="text-muted-foreground">○ Has the gear I need</p>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "view-calendar",
    title: "“View calendar” on the feed",
    problem:
      "The Wonder feed has a “View calendar” link. The benchmark says artists don't need a calendar: no ticketing or event app gives one, and a list grouped by date answers “what's on in March?” better.",
    proposal: "Option A (built): no calendar, the list by date with a “This week” chip. Option B: add the link and a month view, as in Wonder.",
    refs: ["Wonder: Artist Call Feed", "Mobbin benchmark artists.md §2"],
    beforeLabel: "Option A: no calendar (built)",
    afterLabel: "Option B: View calendar",
    before: <TopRow />,
    after: <TopRow calendar />,
  },
  {
    id: "desktop-filters",
    title: "Filters on desktop",
    problem:
      "Phones use a row of chips. The Wonder desktop feed has a sidebar of filters instead, with two the data can't answer yet: pay type and “Has the gear I need”.",
    proposal:
      "Option A (built): the same chips on every screen size, so the filters work the same everywhere. Option B: the sidebar on desktop, with pay type and gear filters added.",
    refs: ["Wonder: Artist Desktop Feed", "Mobbin benchmark artists.md §2 (Spotify chips)"],
    beforeLabel: "Option A: chips everywhere (built)",
    afterLabel: "Option B: sidebar on desktop",
    before: <ChoiceChips type="multiple" aria-label="Filters" options={chips} value={["indie"]} onValueChange={() => {}} />,
    after: <Sidebar />,
  },
];

const meta = {
  title: "Review/2026-11-25 Round 2",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-25-round-2",
    title: "Round 2: the artist feed",
    date: "25 Nov 2026",
    intro: "Two choices on the artist feed. The screens are at Screens / Artist, and at /dev/artist/en in the app.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
