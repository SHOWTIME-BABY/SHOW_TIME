import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ClosingTables, StepScene, TextForms } from "../round8-sketches";
import { AmpAnswers } from "../stage-sketches";
import { ReviewRound, type Proposal } from "../review-round";

// Round 8 (15 Dec 2026): the follow-ups to round 7. Already built on the page for Mía to judge
// in place (localhost, not committed): 7.1.B, the dark stage lighting up as you scroll, and
// 7.3.B, the spotlight opening into "From a free Thursday to showtime".
// Same rules as round 7 (Kowalski: purpose, frequency, speed; Krehel: one moment per screen,
// never in the way; Tompkins: playful but readable; reduced motion always still).

function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-body text-muted-foreground">{children}</p>;
}

const proposals: Proposal[] = [
  {
    id: "text",
    title: "How text arrives, take two",
    problem:
      "Round 7’s options weren’t it. Mía asked for grain that’s more timed, and for type that’s made by lines coming together, like the title sequences in her video (which I couldn’t watch: these are the common ways lines build type in that era).",
    proposal:
      "A: one word per beat, swung, each out of the grain. B: strips of the letters slide in from both sides and lock together. C: vertical slices rise into place, left to right. D: the letters are drawn as outlines, then filled with grain. E: a rule shoots across and the heading rises out of it. The line under it always comes out of the grain after. They can mix: one for section headings, another for the biggest moments.",
    refs: [
      "Rules: under 1.2 s for a heading, readable as soon as it stops (Kowalski, speed); the same move for the same kind of text everywhere (Krehel)",
      "Reduced motion: text just there",
      "src/app/globals.css ([data-reveal]), reveal.tsx",
    ],
    options: [
      { label: "A: word on the beat", content: <TextForms form="beat" /> },
      { label: "B: strips lock together", content: <TextForms form="strips" /> },
      { label: "C: slices rise", content: <TextForms form="slices" /> },
      { label: "D: outlines, then grain", content: <TextForms form="outline" /> },
      { label: "E: out of a rule", content: <TextForms form="rule" /> },
    ],
  },
  {
    id: "steps",
    title: "The four steps, as stage life",
    problem: "Mía’s note on 7.4: the room filling didn’t fit; the cut-paper stage-life sequence (7.1.C) mixes better with the steps.",
    proposal:
      "Each step gets a short cut-paper scene that plays once when it comes into view (about 2 s), in the smooth version: 1. a wall, the poster with the date, the bar. 2. a spotlight opens on the gear, piece by piece, while an artist walks up to look. 3. three artists; the light falls on one, who steps forward. 4. the stage, the artist at the mic, the crowd rising, 21:00. The app pieces stay over them, as the proof.",
    refs: [
      "Rules: one scene per step, plays once and holds (Kowalski, frequency); each scene says its step’s sentence without words (purpose)",
      "Reduced motion: each scene’s last frame",
      "src/components/site/proof-steps.tsx, spotlight.tsx (behind the app pieces, replacing the photos)",
    ],
    options: [
      { label: "1. The venue posts the night", content: <StepScene step={1} /> },
      { label: "2. Artists see the stage first", content: <StepScene step={2} /> },
      { label: "3. The booker chooses", content: <StepScene step={3} /> },
      { label: "4. It’s showtime", content: <StepScene step={4} /> },
    ],
  },
  {
    id: "amp",
    title: "The amp, with Mía’s changes",
    problem: "From 7.5: the rings stopped too abruptly, the amp didn’t match the lit stage, nothing said you were signed up, and it played only once.",
    proposal:
      "The amp is now the one from the lit stage (1.B). Rings thin out and break into grain before they vanish. Once signed up, the line changes to “You’re on the list.” and the button becomes “Play it again”: press to replay, hold to keep the sound coming. The button label is a sketch: say if you want other words.",
    refs: [
      "Rules: feedback for what the person just did (Kowalski, purpose); replay only on their press, nothing loops on its own (frequency)",
      "Reduced motion: the amp still, the line changes",
      "src/components/site/lamp-section.tsx (the sent state)",
    ],
    before: <Note>Round 7’s amp: its own drawing, rings that stop short, the same caption before and after, one play only.</Note>,
    after: <AmpAnswers />,
  },
  {
    id: "closing",
    title: "The end of the page: the room fills",
    problem: "From 7.6: mix the bar and the gig (tables and a standing crowd), people arriving, cut-paper people like the stage-life artist, gear like the lit stage, and keep the words readable.",
    proposal:
      "Under the two buttons, tables land on the beat, people walk in from both sides and sit or stand, and once the room is full the little stage on the right lights up. All of it sits between the buttons and the last line, so “artist” and “or venue?” are never covered. Plays once as the section comes into view, about 4 s.",
    refs: [
      "Rules: the page ends where the night starts (purpose); plays once, then holds (frequency); nothing crosses the text or the buttons (Tompkins, readable)",
      "Reduced motion: the full room, still",
      "src/components/site/closing.tsx",
    ],
    before: <Note>Two giant words on ink and the two buttons, no picture.</Note>,
    after: <ClosingTables />,
  },
];

const meta = {
  title: "Review/2026-12-15 Round 8",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-8",
    title: "Round 8: text, steps, amp and the closing",
    date: "15 Dec 2026",
    intro:
      "The follow-ups to round 7. The lit stage (7.1.B) and the spotlight into the steps (7.3.B) are built on the page so you can judge them in place: http://localhost:3001 (scroll past the hero). Here: new ways for text to arrive, the four steps as stage-life scenes, the amp with your changes, and the closing with tables and people arriving. Code sketches: judge the motion, not the drawing.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
