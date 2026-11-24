"use client";

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { PhotoGrid, type GridPhoto } from "@/components/showtime/photo-grid";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { ReviewRound, type Proposal } from "../review-round";

// Round 4 (24 Nov 2026): choices in the venue onboarding Photos step that the Wonder screen doesn't show.
//
// Decisions (Mía, 24 Nov 2026): 1. buttons always visible on each photo, accepted (built).
// 2. Photos optional, Continue works with none, accepted (built).

const copy = venueOnboardingCopy("en").photos;
const samples: GridPhoto[] = [
  { id: "a", src: "/photos/bass-in-the-haze.jpg" },
  { id: "b", src: "/photos/at-the-mic.jpg" },
];

function Grid({ initial, hoverOnly }: { initial: GridPhoto[]; hoverOnly?: boolean }) {
  const [photos, setPhotos] = useState(initial);
  return (
    // Option B hides each photo's buttons until the photo is hovered or one of its buttons has focus.
    <div
      data-hover-only={hoverOnly}
      className="data-[hover-only=true]:[&_li>div]:opacity-0 data-[hover-only=true]:[&_li>div]:transition-opacity data-[hover-only=true]:[&_li:focus-within>div]:opacity-100 data-[hover-only=true]:[&_li:hover>div]:opacity-100"
    >
      <PhotoGrid photos={photos} copy={copy.grid} onChange={setPhotos} onAddFiles={() => {}} />
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "photo-controls",
    title: "Buttons on each photo",
    problem:
      "Wonder shows clean photos. To reorder without dragging (keyboard, screen readers) and to remove a photo, each one needs a ⋯ menu and a ×.",
    proposal:
      "Option A (built): always visible, like Turo's ×, so nobody has to discover them. Option B: hidden until you hover a photo or tab to it, cleaner but easier to miss, and there's no hover on phones.",
    refs: ["src/components/showtime/photo-grid.tsx", "Wonder: Venue Onboarding Photos", "benchmark: Turo"],
    beforeLabel: "Option A: always visible (built)",
    afterLabel: "Option B: on hover or focus",
    before: <Grid initial={samples} />,
    after: <Grid initial={samples} hoverOnly />,
  },
  {
    id: "no-photos",
    title: "Continuing without photos",
    problem: "Wonder doesn't say whether photos are required. Photos are what artists look at first, but a venue may not have good ones at hand during setup.",
    proposal:
      "Option A (built): optional, Continue works with none and photos can be added later from the profile. Option B: at least one photo, and pressing Continue without one explains why.",
    refs: ["src/components/venue-onboarding/photos-step.tsx", "docs/context.md (onboarding, 23 Nov 2026)"],
    beforeLabel: "Option A: optional (built)",
    afterLabel: "Option B: at least one",
    before: (
      <>
        <Grid initial={[]} />
        <div className="flex justify-end">
          <Button size="lg">{copy.next}</Button>
        </div>
      </>
    ),
    after: (
      <>
        <Grid initial={[]} />
        <p className="text-caption text-error">Add at least one photo: artists choose where to play from the room.</p>
        <div className="flex justify-end">
          <Button size="lg">{copy.next}</Button>
        </div>
      </>
    ),
  },
];

const meta = {
  title: "Review/2026-11-24 Round 4",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-24-round-4",
    title: "Round 4: the Photos step",
    date: "24 Nov 2026",
    intro:
      "Two choices on the venue onboarding Photos step that the Wonder screen doesn't cover. Try both options (hover the photos in option B), then Accept to keep what's built, or Reject and say which you prefer.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
