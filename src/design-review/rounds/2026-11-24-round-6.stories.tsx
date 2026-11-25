"use client";

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field } from "@/components/showtime/field";
import { NumberStepper } from "@/components/showtime/number-stepper";
import { ReviewRound, type Proposal } from "../review-round";

// Round 6 (24 Nov 2026): behaviour choices in Post a Call that the Wonder screen doesn't show.
// Decisions (25 Nov):
// 1. Past deadline: neither A nor B. Disable the options that aren't possible (1 / 2 weeks before a
//    night that's too close), keep No deadline and Pick a date, and the date field only offers days
//    from today to the eve of the first night. If the chosen option stops being possible, the form
//    moves to the next later one and the hint says so.
// 2. Acts: Option A, start at 1 (as built).

const options = [
  { value: "none", label: "No deadline" },
  { value: "week", label: "1 week before" },
  { value: "twoWeeks", label: "2 weeks before" },
  { value: "date", label: "Pick a date" },
];

function Deadline({ auto }: { auto?: boolean }) {
  const [value, setValue] = useState("twoWeeks");
  const past = value === "twoWeeks" || value === "week";
  return (
    <Field
      label="Applications close"
      group
      error={!auto && past ? "For Mon 5 Oct, that deadline has already passed. Pick a later one, or No deadline." : undefined}
      hint={auto && past ? "Mon 5 Oct is too close for this deadline: artists can apply until the day itself." : undefined}
    >
      <ChoiceChips type="single" options={options} value={value} onValueChange={(v) => v && setValue(v)} />
    </Field>
  );
}

function Acts({ initial }: { initial: number }) {
  const [acts, setActs] = useState(initial);
  return (
    <div className="flex items-center justify-between gap-md">
      <div className="flex flex-col">
        <p className="text-body font-title">Acts wanted</p>
        <p className="text-label text-muted-foreground">Artists see “Looking for {acts === 1 ? "1 act" : `${acts} acts`}”.</p>
      </div>
      <NumberStepper value={acts} onChange={setActs} min={1} max={20} label="Acts wanted" fewerLabel="one fewer" moreLabel="one more" />
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "past-deadline",
    title: "A deadline that's already past",
    problem:
      "“2 weeks before” a night that's only 4 days away lands in the past. Here the night is Mon 5 Oct and today is 1 Oct. Wonder doesn't say what should happen.",
    proposal:
      "Option A (built): say so right under the choice and don't publish until the venue picks a later deadline or No deadline. Option B: publish anyway and quietly drop the deadline for those nights, with a note. A is explicit; B never blocks.",
    refs: ["src/components/post-call/post-call-form.tsx"],
    beforeLabel: "Option A: ask the venue (built)",
    afterLabel: "Option B: drop it quietly",
    before: <Deadline />,
    after: <Deadline auto />,
  },
  {
    id: "default-acts",
    title: "How many acts the form starts with",
    problem: "Wonder shows 3 acts wanted; the database starts every Call at 1.",
    proposal:
      "Option A (built): start at 1, the database default and the smallest bill; venues add more. Option B: start at 3, the usual opener-opener-headliner night in Wonder. Either way the venue changes it in one click.",
    refs: ["supabase/migrations/20261121120000_core_schema.sql (desired_artist_count default 1)", "Wonder: Venue Desktop Post A Call"],
    beforeLabel: "Option A: start at 1 (built)",
    afterLabel: "Option B: start at 3",
    before: <Acts initial={1} />,
    after: <Acts initial={3} />,
  },
];

const meta = {
  title: "Review/2026-11-24 Round 6",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-24-round-6",
    title: "Round 6: Post a Call",
    date: "24 Nov 2026",
    intro: "Two behaviours in Post a Call that the Wonder screen doesn't cover. Try both options, then Accept to keep what's built, or Reject and say which you prefer.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
