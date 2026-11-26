"use client";

import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Field } from "@/components/showtime/field";
import { ReviewRound, type Proposal } from "../review-round";

// Round 3 (24 Nov 2026): follow-ups to Mía's notes on round 2.
// 1. Controls are now 12px; cards are 10px, so the box is less round than what's inside it.
// 2. Back looked smaller than Continue: in round 2's sample it was a smaller size by mistake.
// Raw radius values below are only for the comparison.
//
// Decisions (Mía, 24 Nov 2026): 1. card radius 16px, accepted (built). 2. Buttons in one row share a size, accepted
// (rule in button.meta.ts).

function CardSample({ card, id }: { card: string; id: string }) {
  return (
    <div className={`flex flex-col gap-md border bg-background p-inset-lg ${card}`}>
      <Tabs defaultValue="details">
        {/* The tab strip follows the card radius in shadcn (rounded-lg), the tabs inside it the controls. */}
        <TabsList className={card}>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
        </TabsList>
        {/* Every tab needs its panel (Tabs metadata), or the tabs point at nothing. */}
        <TabsContent value="details" className="sr-only">
          Details
        </TabsContent>
        <TabsContent value="photos" className="sr-only">
          Photos
        </TabsContent>
      </Tabs>
      <Field label="Venue name" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} defaultValue="La Dame de Canton" />
      </Field>
      <div className="flex justify-end gap-sm">
        <Button variant="outline" size="lg">
          Back
        </Button>
        <Button size="lg">Continue</Button>
      </div>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "card-radius",
    title: "Card radius now that controls are 12px",
    problem:
      "You asked whether 12px controls conflict with 10px cards. A little: when the inside of a box is rounder than the box, the corners don't nest and the card looks slightly off. Dialogs and the tab strip have the same problem, since they use the card radius too.",
    proposal:
      "Raise the card radius so it's always at least as round as what's inside. 16px is the usual pairing with 12px controls: it nests, and stays crisp. 14px is the smallest that nests; 20px starts to feel soft and bubbly.",
    refs: ["radius.card (design-system/tokens/semantic/dark.json)", "also used by Dialog, Tabs, menus via --radius"],
    options: [
      { label: "10px · now (conflicts)", content: <CardSample card="rounded-[10px]" id="c10" /> },
      { label: "14px · smallest that nests", content: <CardSample card="rounded-[14px]" id="c14" /> },
      { label: "16px · recommended", content: <CardSample card="rounded-[16px]" id="c16" />, highlight: true },
      { label: "20px · softer", content: <CardSample card="rounded-[20px]" id="c20" /> },
    ],
  },
  {
    id: "button-pair",
    title: "Back next to Continue",
    problem:
      "You noticed Back was smaller than Continue in round 2. That was my sample: Back used the default size (36px) and Continue the large one (40px on desktop). Not intended.",
    proposal:
      "Buttons that sit in the same row share one size; only their weight differs (pink for the main action, outline for Back). I'll add it as a rule in the Button metadata, so agents don't repeat the mistake.",
    refs: ["src/components/ui/button.meta.ts (anti-patterns)"],
    beforeLabel: "Before (round 2 sample)",
    afterLabel: "Same size (proposed)",
    before: (
      <div className="flex justify-end gap-sm">
        <Button variant="outline">Back</Button>
        <Button size="lg">Continue</Button>
      </div>
    ),
    after: (
      <div className="flex justify-end gap-sm">
        <Button variant="outline" size="lg">
          Back
        </Button>
        <Button size="lg">Continue</Button>
      </div>
    ),
  },
];

const meta = {
  title: "Review/2026-11-24 Round 3",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-24-round-3",
    title: "Round 3: card radius and button pairs",
    date: "24 Nov 2026",
    intro:
      "Answers to your two notes on round 2. Fields and buttons are now 12px everywhere. Pick a card radius (Accept = 16px, or Reject with the one you prefer in the note), and confirm the button pair.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
