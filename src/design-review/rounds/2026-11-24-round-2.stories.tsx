"use client";

import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/showtime/field";
import { ReviewRound, type Proposal } from "../review-round";

// Round 2 (24 Nov 2026): confirm by eye two choices Mía made in chat.
// 1. Control radius: she chose 8px over 6px (old token), 10px (cards) and 12px (Wonder fields).
// 2. Main button: option B from round 1 (48px on phones, 40px from md up).
// Raw radius values below are only for the comparison; the components use radius.control.
//
// Decisions (Mía, 24 Nov 2026):
// 1. Radius: rejected 8px, chose 12px (now built). Asked whether controls rounder than the 10px
//    cards conflict, and why Back was smaller than Continue: both answered in round 3.
// 2. Main button option B: accepted.

function RadiusSample({ radius, id }: { radius: string; id: string }) {
  return (
    // The sample sits in a card (radius.card, 10px), as forms do on most screens.
    <div className="flex flex-col gap-md rounded-card border bg-background p-inset-md">
      <Field label="Venue name" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} defaultValue="La Dame de Canton" className={radius} />
      </Field>
      <Field label="In a few words" htmlFor={`${id}-about`}>
        <Textarea id={`${id}-about`} defaultValue="Free-entry rock bar near Bastille." className={radius} />
      </Field>
      <div className="flex justify-end gap-sm">
        <Button variant="outline" className={radius}>
          Back
        </Button>
        <Button size="lg" className={radius}>
          Continue
        </Button>
      </div>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "radius",
    title: "Corner radius of fields and buttons",
    problem:
      "The token said 6px, shadcn's components used 8px and the Wonder screens use 12px on fields. You chose 8px in chat; here are the four side by side, on the same form inside a 10px card.",
    proposal:
      "Keep 8px (built): softer than 6px, and still a step below the 10px card around it, so a field never looks rounder than its container. Accept to confirm, or Reject with the size you want in the note.",
    refs: ["design-system/tokens/semantic/dark.json (radius.control)", "design-system/scripts/build-tokens.mjs (rounded-md → radius.control)"],
    options: [
      { label: "6px · old token", content: <RadiusSample radius="rounded-[6px]" id="r6" /> },
      { label: "8px · first choice", content: <RadiusSample radius="rounded-[8px]" id="r8" /> },
      { label: "10px · same as cards", content: <RadiusSample radius="rounded-[10px]" id="r10" /> },
      { label: "12px · Wonder fields (chosen, built)", content: <RadiusSample radius="rounded-md" id="r12" />, highlight: true },
    ],
  },
  {
    id: "button-b",
    title: "Main button next to the fields (option B)",
    problem:
      "In round 1 the 48px Continue button looked heavy next to the 48px field on desktop. You picked B.",
    proposal:
      "B (built): on phones it stays 48px with 16px text for thumbs; from tablet width up it's 40px with 14px text and less padding. Fields stay 48px everywhere. This page is wide, so you see the desktop size; switch Storybook's viewport (toolbar) to a phone to see 48px.",
    refs: ["src/components/ui/button.tsx (size lg)", "Review round 1, item 1"],
    beforeLabel: "Before (48px everywhere)",
    afterLabel: "B (built)",
    before: (
      <>
        <Field label="Venue name" htmlFor="b-before-name">
          <Input id="b-before-name" defaultValue="La Dame de Canton" />
        </Field>
        <div className="flex justify-end">
          <Button className="h-12 px-8 text-body">Continue to photos</Button>
        </div>
      </>
    ),
    after: (
      <>
        <Field label="Venue name" htmlFor="b-after-name">
          <Input id="b-after-name" defaultValue="La Dame de Canton" />
        </Field>
        <div className="flex justify-end">
          <Button size="lg">Continue to photos</Button>
        </div>
      </>
    ),
  },
];

const meta = {
  title: "Review/2026-11-24 Round 2",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-24-round-2",
    title: "Round 2: radius and the main button",
    date: "24 Nov 2026",
    intro:
      "Two choices you made in chat, to confirm by eye. Both are already built. Accept to keep them, or Reject and say what you'd rather have, then Copy decisions and paste them in the chat.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
