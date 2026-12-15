import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AmpV3, ClosingV2, FourSteps, TitleArrival } from "../round9-sketches";
import { ReviewRound, type Proposal } from "../review-round";

// Decided: 1. A with changes (shown as the extra option "A, with Mía's change"); 2. as shown, with
// the two artists not chosen as one empty-handed and one with a triangle (applied); 3. with changes:
// round 8's rings back, the form falls after 1.5 s (applied); 4. as shown.
// Second pass (same day): 1. A-with-change, lines timed to land with their letter; 2. the chosen
// artist wears a dress, the triangle is held up high as an outline; 3. empty email = a false start.
// Round 9 (15 Dec 2026): Mía's round 8 notes, and text arrivals from her reference video
// (a title sequence in the 60s cut-paper style: frames studied, nothing copied).
// Same rules as rounds 7 and 8 (Kowalski: purpose, frequency, speed; Krehel: one moment per
// screen, never in the way; Tompkins: playful but readable; reduced motion always still).

function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-body text-muted-foreground">{children}</p>;
}

const proposals: Proposal[] = [
  {
    id: "text",
    title: "How text arrives, from your video",
    problem:
      "Round 8’s options didn’t look like the references, and the grain made the letters harder to read. What the video does: lines from the scene become parts of the letters, words write out a few letters at a time, stripes pass and leave a name behind, and a moving name doubles like misregistered print. The letters themselves stay clean.",
    proposal:
      "Four ways, all with solid letters (grain only on the lines). A: a bar rises from the floor and stops as the T’s stem; the heading writes out from it. B: a line drops like a string at each word; the word writes out from it, the line goes back up. C: stripes cross the frame and leave the heading behind. D: the heading slides in with a lighter double lagging behind, then they lock together. The line under it always writes out after.",
    refs: [
      "Rules: readable the moment it stops, under 1.6 s for a heading (Kowalski, speed); one way for section headings everywhere, maybe another for the closing (Krehel)",
      "Reduced motion: text just there",
      "src/app/globals.css ([data-reveal]), reveal.tsx",
    ],
    options: [
      { label: "A: the bar becomes the T", content: <TitleArrival form="rise" /> },
      { label: "A, with Mía’s change: the T’s bar from the left, the d’s stem from the top", content: <TitleArrival form="bars" /> },
      { label: "B: lines drop like strings", content: <TitleArrival form="drop" /> },
      { label: "C: stripes leave it behind", content: <TitleArrival form="stripes" /> },
      { label: "D: misregistered double", content: <TitleArrival form="register" /> },
    ],
  },
  {
    id: "steps",
    title: "The four steps, as one sequence",
    problem:
      "Round 8 showed the four scenes as separate options, so they couldn’t be approved together. Notes: more abstract forms in 1; clearer instruments; a guitar bag, not a case; in 3 the other artists must fully vanish, then the band opens to show the chosen one’s band; in 4 the band should be big and clear.",
    proposal:
      "1: a huge table shrinks back to a bar table and uncovers the poster; a soda fizzes on it. 2: the amp head drops onto the cab; the kick drum lands, then the rest of the kit; the artist walks up with a gig bag. 3: the light picks one; the others vanish; the ink band splits to the sides and their bassist and drummer step in. 4: the same band on stage, big and solid, the crowd rising, 21:00. One decision for all four.",
    refs: [
      "Rules: one scene per step, plays once and holds (Kowalski, frequency); the same band from 3 to 4, so it reads as one story (purpose)",
      "Reduced motion: each scene’s last frame",
      "src/components/site/proof-steps.tsx",
    ],
    before: <Note>Round 8: four separate scenes, small instruments, a case that read as a briefcase, the others left as pink grain.</Note>,
    after: <FourSteps />,
  },
  {
    id: "amp",
    title: "The amp, take three",
    problem: "Round 8: the fading rings left stray black grains. Mía asked that, once signed up, holding the button for 3 s makes the form fall to the ground.",
    proposal:
      "Rings are now clean pink lines that thin and break into shorter and shorter dashes, then vanish: no grain filter on them. After signing up, hold “Play it again”: the fields start to shake, and at 1.5 s they fall one after another and land on the floor, tilted. A small line says “Easy, it’s only the waitlist.” Reset to try again. On the site, the form would come back on the next visit.",
    refs: [
      "Rules: a reward for playing with it, only after the job is done (Tompkins); never in the way of signing up (Krehel)",
      "Reduced motion: no shake or fall; the line still changes",
      "src/components/site/lamp-section.tsx",
    ],
    before: <Note>Round 8: rings broke into grain with stray black dots; holding only kept the rings coming.</Note>,
    after: <AmpV3 />,
  },
  {
    id: "closing",
    title: "The end of the page, take two",
    problem: "Round 8: the amp and mic didn’t match the dark stage, seated people floated above the tables, and the musicians’ bags looked like briefcases.",
    proposal:
      "The amp and mic are the dark stage’s own, smaller. Seated people now sit behind the tables, shoulders just above the top. The two musicians walk in with guitar gig bags (neck over the shoulder), and on stage they stand with their bass and guitar across the body; then the stage light comes on.",
    refs: [
      "Rules: nothing crosses the text or the buttons (Tompkins, readable); plays once, then holds (Kowalski, frequency)",
      "Reduced motion: the full room, still",
      "src/components/site/closing.tsx",
    ],
    before: <Note>Round 8: its own amp and mic, floating seated people, briefcase-like cases.</Note>,
    after: <ClosingV2 />,
  },
];

const meta = {
  title: "Review/2026-12-15 Round 9",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-9",
    title: "Round 9: text, the steps, the amp and the closing",
    date: "15 Dec 2026",
    intro:
      "Your round 8 notes, plus text arrivals from your video. Code sketches: judge the motion and the shapes, not the final drawing.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
