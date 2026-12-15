import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FullScreenPage, FullScreenPreview, PinnedSteps } from "../round10-sketches";
import { ReviewRound, type Proposal } from "../review-round";

// Round 10 (15 Dec 2026): a second way to tell "From a free Thursday to showtime", next to the
// one now on the page (one tile per step, each scene playing once).
// First pass, Mía: none as shown. Keep the framed version as an option; add one where the whole
// screen is the animation; more merging: the light turns as the artist walks to the instruments
// and lands on the three artists, who drop lightly into place; the triangle really in the hand;
// no separate last scene: a stage rises under the band already there, then the crowd comes in.
// Second pass applied those to both. Third pass: Mía's storyboard (Downloads/Storyboard.pdf).
// Fourth pass: her notes on it (light, plain text, calmer edge); fifth: no cans, her moment as
// rectangles on a beat; sixth: lights cross through everyone (negative where they touch),
// more and more of them, a slight zoom as the three centre, every instrument whole in the light. In both versions below.

const turn =
  "Built from your storyboard and your notes on it: one of the soda's own bubbles keeps rising, dark inside the soda and pink once out, floats up and grows in one smooth move, pushing the poster, table and glass off screen, and becomes the stage light. She arrives; the light leaves, shrinking, never touching her, and the gear goes dark with it. Then lights cross the screen right through everyone, smallest in the middle, more and more of them at once, and whoever a light touches shows in negative there. She walks up behind the artist with the triangle, another artist drops in behind her (both pink like her), and the three glide to the centre, growing a touch as if the camera moved in. On a beat, a bar of light drops onto her and the other two walk off into the dark; two more bars slam in from the sides over her band, three lights of their own with dark between them, each holding a musician and their whole instrument; they step down in three beats into one stage, then lifts them; a vintage mic comes down on its cable, the crowd arrives, 21:00. Text is plain now, and the paper edge calmer.";

const proposals: Proposal[] = [
  {
    id: "framed",
    title: "In a frame, beside the words and app pieces",
    problem:
      "Earlier passes: the jumps between scenes were cuts rather than one story, and the triangle floated beside the head. Mía then drew the whole sequence as a storyboard.",
    proposal: `The section holds the screen and your scroll plays it, forwards and backwards (scroll inside the box). ${turn} The step's words and its app piece change on the left.`,
    refs: ["Step 1 to 2 as before: the soda's fizz grows into the spotlight", "The triangle fix also applies to the step 3 tile on the page", "src/design-review/round10-sketches.tsx"],
    after: <PinnedSteps />,
  },
  {
    id: "full",
    title: "Full screen",
    problem: "Mía wants to see the animation take the whole screen rather than sit in a rectangle.",
    proposal: `The scene fills the screen while the section holds it; the step's words sit in a dark card at the top right. ${turn} The app pieces aren't in this one: they could follow the scene, or slide in during each hold. To see it fill your actual window, open the story “Full screen” in this round.`,
    refs: [
      "http://localhost:6007/?path=/story/review-2026-12-15-round-10--full-screen",
      "Wider than 16:9 the scene is centred, dark on both sides; taller, dark above and below",
    ],
    after: <FullScreenPreview />,
  },
];

const meta = {
  title: "Review/2026-12-15 Round 10",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-10",
    title: "Round 10: the steps, pinned and continuous",
    date: "15 Dec 2026",
    intro: "A separate proposal: the current steps stay on the page whatever you pick here. Third pass: your storyboard, in both layouts. Scroll inside each box to play it.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// The full-screen version in the whole window: scroll the page.
export const FullScreen: Story = {
  render: () => <FullScreenPage />,
};
