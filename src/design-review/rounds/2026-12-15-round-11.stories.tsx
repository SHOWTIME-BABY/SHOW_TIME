import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProofSteps } from "@/components/site/proof-steps";
import { proofFor } from "@/components/site/proof-screens";
import en from "@/i18n/dictionaries/en.json";
import { FullScreenPage, FullScreenPreview } from "../round10-sketches";
import { ReviewRound, type Proposal } from "../review-round";

// Round 11 (15 Dec 2026): Mía calls the round 10 animation ready. Which way the home page tells
// "From a free Thursday to showtime": the separate step tiles now on the page, the full-screen
// scene, or the full-screen scene with each step's app piece under its words.
// First pass, Mía: option 3 with changes (scene under the words, words in negative, the page's
// circle intro first, gear not early). Asked whether the tiles could be the phone version.

const proposals: Proposal[] = [
  {
    id: "tiles",
    title: "Separate sections (now on the page)",
    problem: "The step tiles are what the page has today: one tile per step, each scene playing once, with its app piece beside it.",
    proposal: "Keep them as they are. Scroll inside the box to see all four.",
    refs: ["src/components/site/proof-steps.tsx", "http://localhost:3001/en"],
    after: (
      <div className="h-[min(80vh,720px)] overflow-y-auto rounded-md border border-border text-brand-ink" tabIndex={0} aria-label="Scroll inside this box to see the four steps as on the page">
        <ProofSteps copy={proofFor("home", en, "en")} />
      </div>
    ),
  },
  {
    id: "full",
    title: "Full screen",
    problem: "The round 10 animation: one continuous scene that holds the screen while the scroll plays it.",
    proposal: "The scene fills the screen; the step's words change in a dark card at the top right. No app pieces. Scroll inside the box, or open the “Full screen” story to see it fill your window.",
    refs: ["http://localhost:6007/?path=/story/review-2026-12-15-round-11--full-screen", "src/design-review/round10-sketches.tsx"],
    after: <FullScreenPreview />,
  },
  {
    id: "full-pieces",
    title: "Full screen, with the app pieces",
    problem: "The full-screen scene shows the story but not the product: the tiles show a piece of the app with each step.",
    proposal: "First pass, your notes: it opens like the page today, a pink circle on ink revealing “From a free Thursday to showtime”; once all is pink the words go and the scene starts. The scene runs under the words and app pieces on the right (the all-pink opening, the dark, the lights), and the words print in negative of whatever is under them, so a light passing under them flips them. The figures stay left of the cards so the cards never hide them. The gear no longer shows inside the light before it drops in.",
    refs: ["http://localhost:6007/?path=/story/review-2026-12-15-round-11--full-screen-with-pieces", "The scene is a little narrower: it fills the screen minus the 360 px column"],
    after: <FullScreenPreview pieces />,
  },
];

const meta = {
  title: "Review/2026-12-15 Round 11",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-11",
    title: "Round 11: how the page tells the steps",
    date: "15 Dec 2026",
    intro: "Pick one for the home page. Scroll inside each box to play it; the two full-screen ones also have their own story to see them in your whole window.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

export const FullScreen: Story = { render: () => <FullScreenPage /> };

export const FullScreenWithPieces: Story = { render: () => <FullScreenPage pieces /> };

// The phone version (below 1024 px, and with reduced motion): the step tiles as on the page now,
// at phone width. Open it in Storybook to see it in a phone-sized frame.
export const Phone: Story = {
  globals: { viewport: { value: "mobile2", isRotated: false } },
  render: () => (
    <div className="bg-brand-paper text-brand-ink">
      <ProofSteps copy={proofFor("home", en, "en")} />
    </div>
  ),
};
