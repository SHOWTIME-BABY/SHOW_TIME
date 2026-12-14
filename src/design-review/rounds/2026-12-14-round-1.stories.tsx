import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { PostCallForm } from "@/components/post-call/post-call-form";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (14 Dec 2026): Mía, testing Post a Call: "the number of groups is easily missed". The
// count sits at the far right of the Programmation card, small, apart from its label. Every screen
// is the real form in French, scrolled to Programmation; only how acts wanted is picked changes.
//
// Benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §2):
// - Luma create event: "Event options" rows that show their value and are edited in place.
// - Aboard create event: "Max attendees" as a plain field with an "Unlimited" toggle.
// - Eventbrite create: "Single event / Recurring event" radio cards, each with a description.
// - Partiful: "You can always edit this later" (kept in every option).

type Layout = "stepper" | "chips" | "row" | "cards";

function Form({ layout }: { layout: Layout }) {
  return (
    <PostCallForm
      copy={venueAppCopy("fr").postCall}
      lang="fr"
      today="2026-10-01"
      genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
      popularGenres={["metal", "folk", "jazz", "hip-hop", "electronic"]}
      existingCallDates={[]}
      venue={{ name: "La Dame de Canton", coverSrc: "/photos/bass-in-the-haze.jpg" }}
      backline="Batterie, 4 micros, sono 2 kW, ampli guitare."
      editBacklineHref="#"
      closeHref="#"
      contacts={[]}
      onPublish={fn()}
      actsPicker={layout}
    />
  );
}

// A story of this round at laptop (1280 × 860) or phone (390 × 844) size, shrunk to fit its column.
function Frame({ id, label, phone = false }: { id: string; label: string; phone?: boolean }) {
  const [w, h] = phone ? [390, 844] : [1280, 860];
  const [scale, setScale] = useState(0.4);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / w));
    observer.observe(el);
    return () => observer.disconnect();
  }, [w]);
  const src = `iframe.html?id=review-2026-12-14-round-1--${id}&viewMode=story`;
  return (
    <figure className="flex min-w-0 flex-col gap-xs">
      <figcaption className="text-caption text-muted-foreground">{label}</figcaption>
      <div ref={box} className="relative w-full overflow-hidden rounded-card border" style={{ height: h * scale }}>
        <iframe title={label} src={src} className="absolute top-0 left-0" style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "0 0" }} />
      </div>
      <a href={src} target="_blank" rel="noreferrer" className="text-caption text-primary underline">
        Open full size and try it (new tab)
      </a>
    </figure>
  );
}

function Screens({ id }: { id: string }) {
  return (
    <div className="grid items-start gap-md md:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]">
      <Frame id={id} label="Laptop" />
      <Frame id={id} label="Phone" phone />
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "acts-wanted",
    title: "How the venue picks how many acts it wants",
    problem:
      "In Programmation, « Groupes recherchés » is a line of text on the left and a small − 1 + on the far right, with nothing between them. On a wide screen the eye never travels there, so a venue can post a night for 1 act without noticing it could ask for more.",
    proposal:
      "Three ways to make it impossible to miss, each keeping « Vous pourrez le changer plus tard ». Chips (recommended): 1 · 2 · 3 · 4 · Plus…, the same chips as « Public attendu » just below, so the form reads as one kind of choice; « Plus… » shows the − + for bigger lineups. Highlighted row: the count line itself (« Cherche 2 groupes ») in large type in a tinted box, with − + beside it, so the venue reads exactly what artists will see. Two cards: « Un seul groupe » / « Plusieurs groupes » first, then how many; it asks the real question first but takes one more click for a lineup.",
    refs: [
      "Benchmark venues.md §2, Luma create event: options as rows showing their value, edited in place → highlighted row",
      "Benchmark venues.md §2, Eventbrite create: « Single event / Recurring event » radio cards with a line each → two cards",
      "Benchmark venues.md §2, Aboard create event: « Max attendees » as a plain field → chips (a small, known range)",
      "Benchmark venues.md §2, Partiful: « You can always edit this later » → kept in every option",
      "This form's « Public attendu » chips (decision 2 Dec 2026) → chips match them",
      "ADR 0004: the count line « Cherche N groupes » is what artists see",
    ],
    stacked: true,
    options: [
      { label: "Now: − 1 + on the right", content: <Screens id="stepper" /> },
      { label: "A: chips 1 · 2 · 3 · 4 · Plus…", highlight: true, content: <Screens id="chips" /> },
      { label: "B: highlighted row « Cherche N groupes »", content: <Screens id="row" /> },
      { label: "C: « Un seul / Plusieurs groupes » cards", content: <Screens id="cards" /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-14 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-14-round-1",
    title: "Round 1: acts wanted in Post a Call",
    date: "14 Dec 2026",
    intro:
      "Post a Call, scrolled to Programmation, with four ways to pick how many acts the night needs. Open one full size to click it. Nothing is saved here.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// Each screen scrolls to Programmation so the choice is in view.
const toLineup: Story["play"] = async ({ canvas }) => {
  const heading = await canvas.findByRole("heading", { name: "Programmation" });
  heading.scrollIntoView({ block: "start" });
};

export const Stepper: Story = { render: () => <Form layout="stepper" />, play: toLineup };

export const Chips: Story = {
  render: () => <Form layout="chips" />,
  play: async (context) => {
    await toLineup(context);
    const { canvas } = context;
    await userEvent.click(canvas.getByRole("radio", { name: "2" }));
    await expect(canvas.getAllByText(/Cherche 2 groupes/)[0]).toBeVisible();
  },
};

export const Row: Story = { render: () => <Form layout="row" />, play: toLineup };

export const Cards: Story = {
  render: () => <Form layout="cards" />,
  play: async (context) => {
    await toLineup(context);
    const { canvas } = context;
    await userEvent.click(canvas.getByRole("radio", { name: /Plusieurs groupes/ }));
    await expect(canvas.getAllByText(/Cherche 2 groupes/)[0]).toBeVisible();
  },
};
