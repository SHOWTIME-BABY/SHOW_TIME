import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IntroReplay } from "../intro-replay";
import { ReviewRound, type Proposal } from "../review-round";

// Round 5 (15 Dec 2026): the hero intro on the website, after a motion review of the live
// site (MotionSites' "Design Motion Principles": Emil Kowalski, Jakub Krehel, Jhey Tompkins).
// Each panel replays the desktop intro with the real lamp art and timings (intro-replay.tsx);
// whatever is picked is then built in globals.css and the hero, desktop and phone.

function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-body text-muted-foreground">{children}</p>;
}

const proposals: Proposal[] = [
  {
    id: "flood",
    title: "How the pink takes over at the end",
    problem:
      "At the end, the dark stage fades out over the pink page. Halfway through, ink and pink mix into a dull mauve for about 0.15 s (the 4.7 s frame on desktop, 2.9 s on phones), right when the lights should be at their brightest.",
    proposal:
      "Let the light itself bring the pink. C (recommended): each beam widens from its lamp until its light covers the stage, so the pink starts as the beams and nothing turns grey. B: the pink opens as a circle from where the beams cross. D: a straight cut on the last flicker, like the stage lights slamming on. A is how it works now. Use Slow motion to compare.",
    refs: ["src/app/globals.css (html.intro-pending … intro-out)", "src/components/site/hero-lights.tsx", "hero-lights-mobile.tsx (same choice, phone timing)"],
    options: [
      { label: "A: fade (now)", content: <IntroReplay flood="fade" /> },
      { label: "B: circle from the crossing", content: <IntroReplay flood="iris" /> },
      { label: "C: the beams widen", highlight: true, content: <IntroReplay flood="cones" /> },
      { label: "D: cut on the beat", content: <IntroReplay flood="cut" /> },
    ],
  },
  {
    id: "beam-gap",
    title: "The beams blink off after the pink comes in",
    problem:
      "In production the stage's beams fade out with the dark, but the pink hero's own beams only come back about 0.13 s later, and they snap on instead of fading. It reads as a glitch right at the end, desktop and phone. Watch the beams in Before at the very end.",
    proposal: "Keep the beams on through the hand-over, so they never drop out. This is a fix rather than a style choice, and it goes with whichever ending is picked in 1.",
    refs: ["src/app/globals.css (.lights-back, .mlights-back during the arrival)", "hero-lights.tsx (timer 5015 ms), hero-lights-mobile.tsx (3230 ms)"],
    before: <IntroReplay flood="fade" beamGap />,
    after: <IntroReplay flood="fade" />,
  },
  {
    id: "end-early",
    title: "Getting out of the intro",
    problem:
      "The intro lasts 5 s on desktop and 3.2 s on phones, and the page can't scroll meanwhile. Only “Skip intro” and Escape end it, and on phones only the button does. Someone who came back to sign up has to wait or find the button.",
    proposal:
      "Any sign that someone wants the page ends the intro: a scroll, a click, a tap or any key, on desktop and phones. It jumps straight to the pink hero, as “Skip intro” does now. It still plays once per visit, and never when motion is turned off.",
    refs: ["hero-lights.tsx and hero-lights-mobile.tsx (finish, intro-skip)"],
    before: (
      <Note>
        Ends with: the “Skip intro” button, or Escape on desktop. Scrolling and tapping do nothing until it’s over. Tab moves through the hidden nav links behind
        the dark stage.
      </Note>
    ),
    after: (
      <Note>
        Ends with: “Skip intro”, any key, a scroll, a click or a tap, desktop and phones. The nav links can’t be reached with Tab until the hero is showing.
      </Note>
    ),
  },
  {
    id: "trace-length",
    title: "How long the lines of light take",
    problem:
      "The intro opens with 1.3 s of lines of light tracing the lamps before anything else appears. It’s the slowest part, and the brand (lamps, name, pink) only starts after it.",
    proposal:
      "B (recommended): the same lines, about a third faster (0.85 s), so the whole intro is 4.6 s instead of 5 s. C drops the lines: the lamps fade in straight away and the intro is 3.7 s. A is now. The phone intro would shorten in the same proportion.",
    refs: ["src/components/site/intro-trace.tsx", "src/app/globals.css (--intro-shift, .intro-trace timings)"],
    options: [
      { label: "A: 1.3 s (now)", content: <IntroReplay flood="fade" /> },
      { label: "B: 0.85 s", highlight: true, content: <IntroReplay flood="fade" traceScale={0.65} /> },
      { label: "C: no lines", content: <IntroReplay flood="fade" traceScale={0} /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-15 Round 5",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-5",
    title: "Round 5: the website’s hero intro",
    date: "15 Dec 2026",
    intro:
      "Four decisions on the lamps’ intro on showtime.baby, from a motion review of the live site. Every panel replays the desktop intro with the real lamp art and timings: press Replay, or Slow motion to see the details. Whatever you pick is built for desktop and phones.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
