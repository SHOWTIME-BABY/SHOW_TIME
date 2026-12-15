import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IntroReplay, type CansIn } from "../intro-replay";
import { ReviewRound, type Proposal } from "../review-round";

// Round 6 (15 Dec 2026): how the cans appear in the hero intro, after round 5 shortened the
// lines of light (0.85 s) and made the pink cut in on the beat. Mía: the cans go from 0 to 100
// too fast. Each panel replays the desktop intro as it is on the site now (intro-replay.tsx),
// changing only the cans' entrance; the close-up row zooms on the left lamp.

const options: { cansIn: CansIn; label: string; highlight?: boolean }[] = [
  { cansIn: "fade", label: "A: quick fade (now)" },
  { cansIn: "crossfade", label: "B: the lines become the cans", highlight: true },
  { cansIn: "develop", label: "C: they come into focus" },
  { cansIn: "wipe", label: "D: they fill in from the top" },
];

const proposals: Proposal[] = [
  {
    id: "cans-in",
    title: "How the cans appear",
    problem:
      "The cans appear in 0.34 s, starting just as the lines of light begin to fade. It reads as a pop: the outline is there, then suddenly the whole can, with nothing joining the two.",
    proposal:
      "Make the lines hand over to the cans: each option starts while the lines are still glowing and takes about 0.55 s, finishing just before the cans turn, so the intro stays the same length. B (recommended): a slow, even crossfade, the outline filling into the drawn can. C: the cans start blurred and bright, like a light warming up, and sharpen. D: the cans fill in from the yoke down, as if lowered into place. A is now. The second row zooms on the left lamp; use Slow motion.",
    refs: ["src/app/globals.css (html.intro-pending .lights-front, .mlights-front)", "src/components/site/intro-trace.tsx (the lines' fade)", "phones get the same choice, in their own timing"],
    options: options.map(({ cansIn, label, highlight }) => ({
      label,
      highlight,
      content: (
        <div className="flex flex-col gap-md">
          <IntroReplay flood="cut" traceScale={0.65} cansIn={cansIn} />
          <IntroReplay flood="cut" traceScale={0.65} cansIn={cansIn} closeUp />
        </div>
      ),
    })),
  },
];

const meta = {
  title: "Review/2026-12-15 Round 6",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-6",
    title: "Round 6: how the cans appear",
    date: "15 Dec 2026",
    intro:
      "One decision on the website’s hero intro: how the cans appear after the lines of light. Every panel replays the desktop intro as it is now, with only the cans’ entrance changed. Press Replay, or Slow motion to see the details. Whatever you pick is built for desktop and phones.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
