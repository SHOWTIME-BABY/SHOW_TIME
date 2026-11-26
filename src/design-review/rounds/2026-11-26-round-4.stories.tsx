import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Spotlight } from "@/components/site/spotlight";
import { ReviewRound, type Proposal } from "../review-round";

// Round 4 (26 Nov 2026): the proof steps on the landing pages. On a phone a whole desktop
// screen is too small to read, and a crop of it looked cut. References Mía shared: Doctolib Pro
// and Joko (UI cards floating over a photo), Dice (one card, big), gigmit (tight crop on one form).
// Decisions (26 Nov): 1 Accept, with a note: the warning banners are see-through, so what they
// overlap showed through (fixed: overlapping pieces sit on an opaque card). 2 Accept, A (photo).
// Built on all three landing pages; the "dimmed screen" option (B) was dropped from the code.

// The page at phone width (375 px): pink ground, the step's title and text, then its figure.
function OnPhone({ title, text, caption, children }: { title: string; text: string; caption: string; children: React.ReactNode }) {
  return (
    <div className="w-[375px] bg-brand-paper px-4 py-10 text-brand-ink">
      <div className="flex flex-col gap-4">
        <h3 className="text-[28px] leading-[1.05] font-bold tracking-[-0.02em]">{title}</h3>
        <p className="text-[18px] leading-[1.5]">{text}</p>
      </div>
      <figure className="mt-10 flex flex-col gap-4">
        {children}
        <figcaption className="text-[15px] leading-[1.4] font-semibold">{caption}</figcaption>
      </figure>
    </div>
  );
}

const steps: Record<"post" | "stage" | "applicants" | "gig", { title: string; text: string; caption: string; screens: { src: string; alt: string; kind: "desktop" | "phone" }[] }> = {
  post: {
    title: "Publiez une Date",
    text: "Le jour, l’heure, le cachet ou les avantages, combien de groupes : c’est sur la Date, avant toute candidature.",
    caption: "Ce que les artistes voient de votre Date.",
    screens: [{ src: "/screens/landing/venue-post-fr.png", alt: "", kind: "desktop" }],
  },
  stage: {
    title: "Votre scène, une fois pour toutes",
    text: "Cochez ce qu’il y a sur votre scène, jusqu’au modèle si vous voulez. Les artistes voient si ça leur convient avant de postuler.",
    caption: "Votre matériel, jusqu’au modèle. Et ce qu’en voit l’artiste.",
    screens: [{ src: "/screens/landing/venue-stage-fr.png", alt: "", kind: "desktop" }],
  },
  applicants: {
    title: "Le lieu choisit",
    text: "Chaque groupe avec sa musique, qui vient et ce dont il a besoin, au même endroit. Retenez, écrivez ou passez.",
    caption: "Les candidatures, et où en est votre affiche.",
    screens: [{ src: "/screens/landing/venue-applicants-fr.png", alt: "", kind: "desktop" }],
  },
  gig: {
    title: "C’est l’heure",
    text: "Horaires, balances et ordre de passage, partagés avec tout le monde à l’affiche.",
    caption: "L’ordre de passage, et ce qu’il faut apporter.",
    screens: [
      { src: "/screens/landing/artist-gig-fr.png", alt: "", kind: "phone" },
      { src: "/screens/landing/artist-gig-stage-fr.png", alt: "", kind: "phone" },
    ],
  },
};

const order: ("post" | "stage" | "applicants" | "gig")[] = ["post", "stage", "applicants", "gig"];

// Before: the whole screen, as it was on the site.
const Screen = ({ src }: { src: string }) => (
  <div className="rounded-[8px] bg-brand-ink p-[3px]">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt="" className="w-full rounded-[5px]" />
  </div>
);

const stack = (backdrop: "photo" | "now") => (
  <div className="flex flex-col">
    {order.map((step) => (
      <OnPhone key={step} {...steps[step]}>
        {backdrop === "now" ? <Screen src={steps[step].screens[0].src} /> : <Spotlight kind={step} lang="fr" />}
      </OnPhone>
    ))}
  </div>
);

const proposals: Proposal[] = [
  {
    id: "proof-format",
    title: "Show the pieces of the app, not the whole screen",
    problem:
      "On a phone, a whole desktop screen shrinks to about a quarter of its size: it reads as “a screen” but nobody can read what is on it. Cropping it looked cut.",
    proposal:
      "Lift out the one or two pieces that prove the step, at their real app size, overlapping slightly, over a concert photo (Doctolib, Joko). They are the app’s own components rendered live, so they stay sharp. Post a Date: the card artists see and the “artists wanted” stepper. Stage: the amp model and the match line. Choosing: the applicants and the lineup bars. Showtime: the running order with your slot and the “bring your bass amp” warning. On desktop the same tile sits beside the text. Home and Artists get their own set once this is decided.",
    refs: ["src/components/site/spotlight.tsx", "src/components/site/proof-steps.tsx", "info.doctolib.fr", "home.joko.com", "dice.fm", "gigmit.com"],
    beforeLabel: "Now: the whole screen (375 px)",
    afterLabel: "Proposed: pieces over a photo (375 px)",
    before: stack("now"),
    after: stack("photo"),
  },
  {
    id: "proof-backdrop",
    title: "Behind the pieces: a photo or the screen they come from",
    problem: "If we go with pieces, what sits behind them sets the mood of the whole section.",
    proposal:
      "A (recommended): a concert photo in grey, so the section feels like a gig and the pieces read as the app. B: the dimmed screen they come from, which says “this is a piece of a real screen” but looks busier.",
    refs: ["src/components/site/spotlight.tsx"],
    afterLabel: "A: concert photo (accepted, built)",
    after: <OnPhone {...steps.stage}><Spotlight kind="stage" lang="fr" /></OnPhone>,
  },
];

const meta = {
  title: "Review/2026-11-26 Round 4",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-26-round-4",
    title: "Round 4: proof on the landing pages",
    date: "26 Nov 2026",
    intro: "How the landing pages prove each step on a phone. Every panel is shown at phone width (375 px), in French, on the Venues page.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
