"use client";

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field, fieldIds } from "@/components/showtime/field";
import { StepList } from "@/components/showtime/step-list";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1: visual choices made while building venue onboarding (24 Nov 2026).
// "Before" panels reproduce the earlier look with the same components.
//
// Decisions (Mía, 24 Nov 2026):
// 1. Fields at 48px: accepted. Main button: option B, 48px on phones, 40px with 14px text from md up
//    (the 48px button looked heavy next to the field on desktop).
// 2. Error state: accepted.
// 3. Genre limit, dim the rest (option B): accepted.
// 4. Finished steps as ticked circles that link back: accepted.

const genres = ["Rock", "Indie", "Pop", "Punk", "Garage", "Jazz", "Blues", "Folk"].map((label) => ({
  value: label.toLowerCase(),
  label,
}));

function GenresDisabledAtMax() {
  const [value, setValue] = useState(["rock", "indie", "pop", "punk", "garage"]);
  return (
    <Field label="Genres (pick 1 to 5)" group>
      <ChoiceChips type="multiple" options={genres} value={value} onValueChange={setValue} max={5} />
    </Field>
  );
}

function GenresMessageOverMax() {
  const [value, setValue] = useState(["rock", "indie", "pop", "punk", "garage"]);
  const over = value.length > 5;
  return (
    <Field label="Genres (pick 1 to 5)" group error={over ? "Pick 5 at most: untick one first." : undefined}>
      <ChoiceChips type="multiple" options={genres} value={value} onValueChange={setValue} />
    </Field>
  );
}

const steps = [
  { title: "Basics", description: "Name, type, address", href: "#" },
  { title: "Photos", description: "What artists see first" },
  { title: "Your stage", description: "Gear acts can use" },
  { title: "Review & publish", description: "See it as an artist" },
];

const proposals: Proposal[] = [
  {
    id: "field-size",
    title: "Fields and the main button at 48px",
    problem:
      "shadcn's defaults are 36px fields with 14px text. Every Wonder form uses 48px fields with 16px text, and a 48px main button.",
    proposal:
      "Set Input, Textarea and Button size=\"lg\" to the Wonder sizes once, on the primitives, so every form matches without per-screen overrides. 16px text also stops iPhones zooming in on focus.",
    refs: ["src/components/ui/input.tsx", "Wonder: Venue Onboarding Basics"],
    before: (
      <>
        <Field label="Venue name" htmlFor="before-size-name">
          <Input id="before-size-name" defaultValue="La Dame de Canton" className="h-9 bg-transparent px-3 text-label" />
        </Field>
        <div className="flex justify-end">
          <Button className="h-10 px-6 text-label">Continue to photos</Button>
        </div>
      </>
    ),
    after: (
      <>
        <Field label="Venue name" htmlFor="after-size-name">
          <Input id="after-size-name" defaultValue="La Dame de Canton" />
        </Field>
        <div className="flex justify-end">
          <Button size="lg">Continue to photos</Button>
        </div>
      </>
    ),
  },
  {
    id: "error-state",
    title: "How a field shows an error",
    problem: "The Wonder screens have no error state. The code needed one for a missing venue name and a capacity that isn't a number.",
    proposal:
      "Red border on the field and a short message under it, in the error colour, replacing the hint. Shown only after the venue presses Continue, then updated as they type; the cursor jumps to the first problem.",
    refs: ["src/components/showtime/field.tsx", "ADR 0006"],
    beforeLabel: "Before (no error design)",
    before: (
      <Field label="Capacity" htmlFor="before-error" hint="Optional. Artists filter by capacity, so it helps the right acts find you.">
        <Input id="before-error" defaultValue="abc" aria-describedby={fieldIds("before-error").message} />
      </Field>
    ),
    after: (
      <Field label="Capacity" htmlFor="after-error" error="Capacity is a number of people, above 0.">
        <Input id="after-error" defaultValue="abc" aria-invalid aria-describedby={fieldIds("after-error").message} />
      </Field>
    ),
  },
  {
    id: "genre-limit",
    title: "What happens at 5 genres",
    problem: "Artists pick 1 to 5 genres. Something has to stop a sixth. Try both: 5 are already on.",
    proposal:
      "Option B (built): the other chips dim and can't be picked until one is unticked. Option A lets the sixth click happen and shows a message instead. B prevents the mistake; A explains it.",
    refs: ["src/components/showtime/choice-chips.tsx", "Wonder: Onboarding Artist Genres"],
    beforeLabel: "Option A: message",
    afterLabel: "Option B: dim the rest (built)",
    before: <GenresMessageOverMax />,
    after: <GenresDisabledAtMax />,
  },
  {
    id: "step-done",
    title: "Finished steps in the setup list",
    problem: "On the Wonder Photos screen, finished steps are plain text with a ✓. The code shows them with a ticked circle, like the other steps' numbered circles, and they link back.",
    proposal: "Keep the circles for every step (a tick once done) so the list keeps one rhythm, and make finished steps clickable to go back and edit.",
    refs: ["src/components/showtime/step-list.tsx", "Wonder: Venue Onboarding Photos"],
    beforeLabel: "Before (Wonder, Photos step)",
    before: (
      <ol aria-label="Venue setup (Wonder)" className="flex flex-col gap-sm text-label">
        <li className="text-muted-foreground">✓ Basics</li>
        <li>● Photos</li>
        <li className="text-muted-foreground">3 Your stage</li>
        <li className="text-muted-foreground">4 Review &amp; publish</li>
      </ol>
    ),
    after: <StepList steps={steps} current={1} aria-label="Venue setup (proposed)" />,
  },
];

const meta = {
  title: "Review/2026-11-24 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-24-round-1",
    title: "Round 1: venue onboarding choices",
    date: "24 Nov 2026",
    intro:
      "Four visual choices I made while building the venue onboarding, none designed in Wonder. Pick Accept, Later or Reject for each, add a note if something should change, then Copy decisions and paste them in the chat.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
