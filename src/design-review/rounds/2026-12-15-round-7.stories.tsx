import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SectionChange, StageLifeSequence, TextArrival } from "../cutout-sketches";
import { AmpAnswers, ClosingScene, RoomFills, StageLightsUp } from "../stage-sketches";
import { ReviewRound, type Proposal } from "../review-round";

// Round 7 (15 Dec 2026): motion across the landing page, below the hero. Mía's direction:
// old jazz two-colour illustration, big flat forms that slide in to reveal things, figures
// moving through them, bits of stage life appearing and fading. Judged against the "Design
// Motion Principles" rules (Emil Kowalski: purpose, frequency, speed; Jakub Krehel: one
// orchestrated moment per screen, nothing that blocks; Jhey Tompkins: playful but readable,
// reduced motion always). Every panel is a code sketch: the motion is what's being decided;
// the artwork is drawn properly in the lamps' print style once a direction is chosen.

function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-body text-muted-foreground">{children}</p>;
}

const proposals: Proposal[] = [
  {
    id: "stage-life",
    title: "The dark stage: a sequence of stage life",
    problem:
      "“Too many stages are dark” is the page’s argument, but its right half is a stock-looking haze photo that never moves. It’s the one big picture after the hero, and it says “concert” rather than “a night at your venue”.",
    proposal:
      "Replace the photo with a short cut-paper sequence, 6 s, played once when the section comes into view, then held: pink forms land on a swung beat, the instruments appear on them, the artist walks in to the mic, and the night goes by in small words (load-in, soundcheck, doors, showtime). Things dissolve into grain instead of fading. D (recommended) runs “on twos”, 12 drawings a second, the stutter of hand-made cut-outs. B is the first idea: the stage drawn in grain, lit by the lamps as you scroll.",
    refs: [
      "Rules: one orchestrated moment for the section (Krehel); plays once, then holds still (Kowalski, frequency); never blocks reading, text stays on the left",
      "Reduced motion: the last frame, still",
      "src/components/site/dark-stage.tsx (replaces the photo)",
    ],
    options: [
      { label: "A: haze photo (now)", content: <Note>The crowd photo in pink and ink, with a slow drift. No story, no stage.</Note> },
      { label: "B: the stage lights up (grain)", content: <StageLightsUp /> },
      { label: "C: stage life, smooth", content: <StageLifeSequence onTwos={false} /> },
      { label: "D: stage life, on twos", highlight: true, content: <StageLifeSequence onTwos /> },
    ],
  },
  {
    id: "text-arrival",
    title: "How text arrives as you scroll",
    problem:
      "Every block on the page rises 24 px and fades in. It’s the default of every template, it says nothing about Showtime, and the fade passes through a muddy half-pink on ink.",
    proposal:
      "C (recommended): text comes up out of the grain, like the beams, in 0.6 s, lines a beat apart. B: a pink bar sweeps in and out, uncovering each line, the jazz-title move: strong, but only for the big section headings, never for paragraphs. A is now.",
    refs: [
      "Rules: under 0.7 s, readable at once, no movement of the text itself (Kowalski, speed); the same move everywhere so it reads as the brand (Krehel)",
      "Reduced motion: text just there",
      "src/app/globals.css ([data-reveal]), src/components/site/reveal.tsx",
    ],
    options: [
      { label: "A: rise and fade (now)", content: <TextArrival kind="fade" /> },
      { label: "B: bars uncover it", content: <TextArrival kind="bar" /> },
      { label: "C: out of the grain", highlight: true, content: <TextArrival kind="grain" /> },
    ],
  },
  {
    id: "section-change",
    title: "From an ink section to a pink one",
    problem: "The page switches between ink and pink sections with a hard edge as you scroll. It works, but the biggest colour change on the page passes without a gesture.",
    proposal:
      "Once, at the hand-over to “From a free Thursday to showtime”: B (recommended) a spotlight opens from a point on the stage until its pink is the next section; C five curtain strips drop in on a swung beat. Tied to the scroll, so it follows your thumb and never plays on its own. A keeps the plain edge.",
    refs: [
      "Rules: driven by scrolling, so it can’t be in the way (Krehel); used once on the page, not at every section (Kowalski, frequency)",
      "Reduced motion: the plain edge",
      "src/app/[lang]/page.tsx, between LampSection and ProofSteps",
    ],
    options: [
      { label: "A: plain edge (now)", content: <SectionChange kind="cut" /> },
      { label: "B: a spotlight opens", highlight: true, content: <SectionChange kind="spot" /> },
      { label: "C: curtain strips", content: <SectionChange kind="bars" /> },
    ],
  },
  {
    id: "room",
    title: "The room fills as the booking happens",
    problem:
      "The four steps prove the app with real pieces of it, over concert photos. The photos show the end result every time, so the story “a free Thursday becomes a full night” isn’t told by the pictures.",
    proposal:
      "Behind the app pieces, one drawn room that fills step by step: empty on the free Thursday, a few people as artists apply, more once the booker chooses, and on “It’s showtime” the artist is on stage and the lights come on. A: seated at tables, a bar. B: a standing crowd, a gig. Drawn in the cut-paper style if round 7.1 goes that way.",
    refs: [
      "Rules: motion that carries the argument (Kowalski, purpose); people step in, 0.4 s each, a few at a time, never all at once (Tompkins)",
      "Reduced motion: each step shows its room, still",
      "src/components/site/proof-steps.tsx, spotlight.tsx",
    ],
    options: [
      { label: "A: a bar, seated", content: <RoomFills room="seated" /> },
      { label: "B: a gig, standing", content: <RoomFills room="standing" /> },
      { label: "C: keep the photos", content: <Note>Concert photos behind the app pieces, as now.</Note> },
    ],
  },
  {
    id: "amp",
    title: "The amp answers a signup",
    problem: "Joining the waitlist ends with a line of text. It’s the one moment someone does something on the page, and nothing on stage reacts.",
    proposal:
      "Beside the confirmation, an amp: when the form is sent, its speakers push out three rings that break into grain as they spread (1.1 s, once). Sound you can see: no real audio, which browsers block and nobody wants on a website.",
    refs: [
      "Rules: feedback for an action the person just took (Kowalski, purpose); plays once, nothing loops (frequency)",
      "Reduced motion: the amp, still, with the confirmation",
      "src/components/site/lamp-section.tsx (the sent state)",
    ],
    before: <Note>“You’re on the list” replaces the form. Nothing moves.</Note>,
    after: <AmpAnswers />,
  },
  {
    id: "closing",
    title: "The end of the page",
    problem: "The closing (“artist / or venue?”) is two giant words on ink with the two buttons between them. It’s the last thing people see, and it’s the only section with no stage at all.",
    proposal:
      "A (recommended): a crowd rises behind the last line as you scroll in, then sways very slightly, slower than a heartbeat: the page ends where the night starts. B: a stage rises under the two buttons and two beams light them. Either one, not both.",
    refs: [
      "Rules: scroll-driven rise (Krehel); the sway is 5 px at 76 bpm and stops after a few seconds (Kowalski, frequency; Tompkins, never distracting from the buttons)",
      "Reduced motion: the crowd or stage, still",
      "src/components/site/closing.tsx",
    ],
    options: [
      { label: "A: a crowd rises", highlight: true, content: <ClosingScene kind="crowd" /> },
      { label: "B: a stage rises", content: <ClosingScene kind="stage" /> },
      { label: "C: keep it as is", content: <Note>Two giant words and the buttons, no picture.</Note> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-15 Round 7",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-7",
    title: "Round 7: motion across the landing page",
    date: "15 Dec 2026",
    intro:
      "Six places below the hero where motion could tell the story of a night, in the old-jazz cut-paper direction, in our pink and ink with the lamps’ grain. Every panel is a code sketch: judge the motion, not the drawing (the artwork gets drawn properly once a direction is picked). Sliders stand in for scrolling. The hero stays as it is.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
