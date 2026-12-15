import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { venueGigCopy, type VenueGigCopy } from "@/i18n/app/venue-gig";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { sampleVenueGig } from "@/app/dev/fixtures/venue-gig";
import { sampleVenueCalls } from "@/app/dev/fixtures/venue-calls";
import { sampleArtist, sampleGig } from "@/app/dev/fixtures/artist-calls";
import { GigOverview } from "@/components/venue-gig/gig-overview";
import { VenueCalendar } from "@/components/venue-calendar/venue-calendar";
import { GigPage } from "@/components/artist-app/gig-page";
import { ReviewRound, type Proposal } from "../review-round";

// Decided 15 Dec 2026: 1 and 2 proposed, with changes (« concert », not « soirée »; suggested
// times and the order kept from the acts until the venue shares it went to round 2); 3 and 4 went
// to round 2026-12-15-2. The "Now" screens pass the switches off.
//
// Round 1 (15 Dec 2026): Mía's feedback from testing a night end to end as Le Petit Néon. Every
// screen is the real component in French with sample data; only the part a proposal is about changes.
//
// Benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md):
// - §6 Luma manage event: the event opens on its Overview tab, from anywhere it's listed.
// - §5 Turo booked trip: a "Next steps" checklist where each step is a button that does it.
// - §6 Eventbrite organiser home: the next event with what's still missing, in words.
// - §3 Jobber: a counter says what needs doing rather than a bare dot.

const fr = venueGigCopy("fr");

type Proposed = React.ComponentProps<typeof GigOverview>["proposed"];
// Later decisions (round 2026-12-15-2) are off here, so the frames show what this round showed.
const before: Proposed = { suggestTimes: false, order: false, lineupOrder: false, perActLength: false, rememberTimes: false, communication: false };

// No set or soundcheck time decided yet: the state Mía saw.
function noTimes() {
  const gig = sampleVenueGig("fr", "#");
  return { ...gig, slots: gig.slots.map(() => ({ start: "", end: "" })), acts: gig.acts.map((a) => ({ ...a, soundcheck: undefined })), schedule: { ...gig.schedule, soundchecks: undefined, firstSet: undefined } };
}

function Overview({ proposed, copy = fr, empty = false }: { proposed?: Proposed; copy?: VenueGigCopy; empty?: boolean }) {
  return <GigOverview copy={copy} lang="fr" gig={empty ? noTimes() : sampleVenueGig("fr", "#")} onReorder={fn()} onSetTimes={async () => true} onPosterChange={fn()} onRequestKit={fn()} proposed={{ ...before, ...proposed }} />;
}

// Kit names for proposal 4, as copy: the button, its label, and the state line.
const kitAs = (open: string, label: string, statusComplete: string): VenueGigCopy => ({ ...fr, kit: { ...fr.kit, open, label, statusComplete } });
const kitPresse = kitAs("Kit presse", "Kit presse de {name}", "Kit presse complet");
const bioPhotos = kitAs("Bio et photos", "Bio et photos de {name}", "Bio, photos et liens au complet");

const gigFr = sampleGig("fr", "2026-09-12", "a-boule")!;
function ActPoster({ proposed }: { proposed: boolean }) {
  const copy = artistAppCopy("fr");
  const t = proposed ? { ...copy, gig: { ...copy.gig, posterIntro: "" } } : copy;
  return <GigPage copy={t} lang="fr" gig={gigFr} backline={sampleArtist("fr").backline} today="2026-09-12" hrefs={{ back: "#", message: "#" }} acts={[]} />;
}

// A story of this round at laptop size (1280 × 860), shrunk to fit its column.
function Frame({ id, label }: { id: string; label: string }) {
  const [w, h] = [1280, 860];
  const [scale, setScale] = useState(0.4);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / w));
    observer.observe(el);
    return () => observer.disconnect();
  }, [w]);
  const src = `iframe.html?id=review-2026-12-15-round-1--${id}&viewMode=story`;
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

const pair = (a: { id: string; label: string }, b: { id: string; label: string }) => (
  <div className="grid gap-md md:grid-cols-2">
    <Frame {...a} />
    <Frame {...b} />
  </div>
);

const proposals: Proposal[] = [
  {
    id: "open-night",
    title: "Opening a night's Aperçu from the Calendar",
    problem:
      "On the Calendar, the day's card only offers the pencil (edit the Date) and « Examiner » when there are applications. The night's own page (Aperçu, Candidatures, Messages) can't be reached from there once its acts are confirmed.",
    proposal:
      "The night's title becomes a link, and a « Voir la soirée › » button closes the card, whatever the night's state. The pencil stays for editing.",
    refs: ["Benchmark venues.md §6, Luma manage event: an event opens on its Overview from wherever it's listed", "Wonder: Venue Desktop Calendar (day card)"],
    before: <Frame id="calendar-now" label="Laptop" />,
    after: <Frame id="calendar-proposed" label="Laptop" />,
  },
  {
    id: "times",
    title: "Times: an empty state, and where the set length lives",
    problem:
      "With no times set yet, the button reads « Modifier les horaires », as if there were something to change. The set length (45 min) is chosen when the Date is posted and isn't shown or changeable anywhere near the times.",
    proposal:
      "While nothing is set, the button is the pink main button « Ajouter les horaires »; once a time is saved it goes back to « Modifier les horaires » (your 12 Dec decision). The times window says « Sets de 45 min. » with « Changer la durée », which opens Edit the Date, where the length already lives.",
    refs: ["Benchmark venues.md §5, Turo booked trip: the next step is a button that does it", "Review round 2026-12-12-1, decision 1: « Modifier les horaires »", "Post a Call: « Durée du set »"],
    stacked: true,
    before: pair({ id: "times-now", label: "No times yet" }, { id: "times-dialog-now", label: "The times window" }),
    after: pair({ id: "times-proposed", label: "No times yet" }, { id: "times-dialog-proposed", label: "The times window" }),
  },
  {
    id: "poster",
    title: "The poster: a button, and plainer words",
    problem:
      "« Affiche de la soirée » sits in the Before the night list like a to-do with « Facultatif », but clicking the row opens a file picker. In a checklist, clicking reads as ticking it off, so it's unclear where to upload. Once added, it says « partagée avec les groupes », and the acts' page says the same poster is for every act and to share it, which says too much.",
    proposal:
      "The row keeps its tick circle and label, with an « Ajouter » button on the right (« Remplacer » once there's one), and the file's name under the label. « Facultatif » goes. On the acts' Gig page the section is just « Affiche » with the poster and « Télécharger l’affiche », no sentence.",
    refs: ["Benchmark venues.md §5, Turo booked trip: each step of « Next steps » is its own button", "Decision 28 Nov 2026: one poster per night, shared with the acts on the bill"],
    stacked: true,
    before: pair({ id: "poster-now", label: "Venue: Before the night" }, { id: "act-poster-now", label: "Act: Gig page" }),
    after: pair({ id: "poster-proposed", label: "Venue: Before the night" }, { id: "act-poster-proposed", label: "Act: Gig page" }),
  },
  {
    id: "kit",
    title: "The acts' kit: a status instead of an orange dot, and its name",
    problem:
      "The Low End's « Kit com » button has an orange dot, Les Marées' doesn't, and both buttons do the same thing, so the dot doesn't say what it means. « Kit com » isn't how venues say it. Inside, « Demander à The Low End » uses an envelope with a question mark that reads oddly.",
    proposal:
      "Under each act's name, its kit's state in words: « Kit presse complet » with a tick, or « Il manque une bio et des liens » in orange. The button drops the dot. « Demander à … » gets a send arrow. Two names to choose from: « Kit presse » (what promoters call it, recommended) or « Bio et photos » (plainer). Opened on The Low End so the ask shows.",
    refs: [
      "Benchmark venues.md §6, Eventbrite organiser home: what's missing said in words",
      "Benchmark venues.md §3, Jobber: counters that say what needs doing, not a bare dot",
      "Review round 2026-12-02-1, option A: the kit per act",
      "Venue interviews (docs/research/insights.md §5): venues ask for bio, photos and links to announce the night",
    ],
    stacked: true,
    options: [
      { label: "Now: « Kit com » with an orange dot", content: <Frame id="kit-now" label="Laptop" /> },
      { label: "A: « Kit presse », state under the name", highlight: true, content: <Frame id="kit-presse" label="Laptop" /> },
      { label: "B: « Bio et photos », state under the name", content: <Frame id="kit-bio" label="Laptop" /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-15 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-1",
    title: "Round 1: the night's Aperçu, from your test",
    date: "15 Dec 2026",
    intro: "Your feedback on point 6 of the test, as four proposals on the real screens in French. Open one full size to click it. Nothing is saved here.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// 1. The Calendar, on the day of a night with its acts confirmed.
function Calendar({ openNight }: { openNight: boolean }) {
  return <VenueCalendar copy={venueCalendarCopy("fr")} lang="fr" calls={sampleVenueCalls("fr", "#")} today="2026-09-10" hrefs={{ postCall: "#", applicants: "#", message: "#" }} openNight={openNight} />;
}
export const CalendarNow: Story = { render: () => <Calendar openNight={false} /> };
export const CalendarProposed: Story = {
  render: () => <Calendar openNight />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Voir le concert/ })).toBeVisible();
  },
};

// 2. Times.
const openTimes: Story["play"] = async ({ canvas }) => {
  await userEvent.click(canvas.getByRole("button", { name: /les horaires/ }));
  await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
};
export const TimesNow: Story = { render: () => <Overview empty proposed={{ times: false }} /> };
export const TimesProposed: Story = {
  render: () => <Overview empty proposed={{ times: true }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Ajouter les horaires" })).toBeVisible();
  },
};
export const TimesDialogNow: Story = { render: () => <Overview proposed={{ times: false }} />, play: openTimes };
export const TimesDialogProposed: Story = {
  render: () => <Overview proposed={{ times: true }} />,
  play: async (context) => {
    await openTimes(context);
    await expect(screen.getByText("Sets de 45 min.")).toBeInTheDocument();
    await expect(screen.getByRole("link", { name: "Changer la durée" })).toBeInTheDocument();
  },
};

// 3. The poster.
const toChecklist: Story["play"] = async ({ canvas }) => {
  (await canvas.findByRole("heading", { name: "Avant le concert" })).scrollIntoView({ block: "start" });
};
export const PosterNow: Story = { render: () => <Overview />, play: toChecklist };
export const PosterProposed: Story = {
  render: () => <Overview proposed={{ poster: true }} />,
  play: async (context) => {
    await toChecklist(context);
    const { canvas } = context;
    await expect(canvas.getByText("Ajouter")).toBeVisible();
    await expect(canvas.queryByText("Facultatif")).toBeNull();
  },
};
const toPoster: Story["play"] = async ({ canvas }) => {
  (await canvas.findByRole("link", { name: "Télécharger l’affiche" })).scrollIntoView({ block: "center" });
};
export const ActPosterNow: Story = { render: () => <ActPoster proposed={false} />, play: toPoster };
export const ActPosterProposed: Story = {
  render: () => <ActPoster proposed />,
  play: async (context) => {
    await toPoster(context);
    await expect(context.canvas.queryByText(/La même affiche/)).toBeNull();
  },
};

// 4. The kit, opened on The Low End (bio and links missing).
const openKit =
  (label: string) =>
  async ({ canvas }: { canvas: { getByRole: (role: string, options: { name: string }) => HTMLElement } }) => {
    await userEvent.click(canvas.getByRole("button", { name: `${label} de The Low End` }));
  };
export const KitNow: Story = { render: () => <Overview />, play: openKit("Kit com") };
export const KitPresse: Story = {
  render: () => <Overview copy={kitPresse} proposed={{ kit: true }} />,
  play: async (context) => {
    await openKit("Kit presse")(context);
    await expect(context.canvas.getByText("Kit presse complet")).toBeVisible();
    await expect(context.canvas.getByText(/Il manque une bio et des liens/)).toBeVisible();
  },
};
export const KitBio: Story = { render: () => <Overview copy={bioPhotos} proposed={{ kit: true }} />, play: openKit("Bio et photos") };
