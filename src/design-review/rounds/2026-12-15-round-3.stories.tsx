import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fn } from "storybook/test";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { applicantsCopy } from "@/i18n/app/applicants";
import { sampleVenueGig } from "@/app/dev/fixtures/venue-gig";
import { sampleApplications, sampleCall } from "@/app/dev/fixtures/applicants";
import { CommunicationPanel, GigOverview } from "@/components/venue-gig/gig-overview";
import { ReviewApplicants } from "@/components/applicants/review-applicants";
import { CallPageHeader } from "@/components/venue-app/call-page-header";
import type { ReviewApplication } from "@/components/applicants/types";
import { ReviewRound, type Proposal } from "../review-round";

// Round 3 (15 Dec 2026): what round 2026-12-15-2 sent back as « none of these ». Real components in
// French with sample data.
//
// Benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11/):
// - venues.md §5, Turo booked trip: « Next steps », each line its state and its own button (the rows here).
// - venues.md §4, Wellfound / Homerun review: one list, one applicant at a time (where recommendations join).
// - venues.md §6 (Luma): a Call is one page with tabs, each its own address (option B of proposal 1).

const fr = venueGigCopy("fr");
const gig = sampleVenueGig("fr", "#");
const now = new Date("2026-09-01T12:00:00Z");

function Overview({ communication }: { communication?: "section" | "tab" }) {
  return <GigOverview copy={fr} lang="fr" gig={gig} onReorder={fn()} onSetTimes={async () => true} onPosterChange={fn()} onRequestKit={fn()} onDownloadKit={fn()} proposed={{ communication: communication ?? false }} />;
}

function CommunicationTab() {
  const tabs = applicantsCopy("fr").tabs;
  return (
    <div className="min-h-dvh bg-background">
      <CallPageHeader
        lang="fr"
        title={gig.title}
        status="filled"
        subtitle="mar. 15 septembre · Ouverture 20:00 · Indie, Folk · Cachet 120 €"
        current="communication"
        copy={tabs}
        tabs={{ overview: { href: "#" }, communication: { href: "#" }, applicants: { href: "#" }, messages: { href: "#" } }}
      />
      <div className="max-w-2xl p-inset-lg">
        <CommunicationPanel copy={fr} lang="fr" acts={gig.acts} poster={gig.poster} onPosterChange={fn()} onRequestKit={fn()} onDownloadKit={fn()} />
      </div>
    </div>
  );
}

// Two acts recommended by acts on the bill, who haven't applied.
const apps = sampleApplications("fr", now);
const recommended: ReviewApplication[] = [
  { ...apps[0], id: "rec-night-tram", status: "pending", unseen: true, recommendationOnly: true, recommendedBy: "Les Marées", appliedAt: apps[0].appliedAt, artist: { ...apps[0].artist, name: "Night Tram" } },
  { ...apps[1], id: "rec-lune-basse", status: "pending", unseen: true, recommendationOnly: true, recommendedBy: "The Low End", appliedAt: apps[1].appliedAt, artist: { ...apps[1].artist, name: "Lune Basse" } },
];
function Applicants({ recommendations }: { recommendations?: "pinned" | "stage" }) {
  return (
    <ReviewApplicants
      copy={applicantsCopy("fr")}
      lang="fr"
      call={sampleCall("fr")}
      applications={[...recommended, ...apps]}
      now={now.toISOString()}
      hrefs={{ overview: "#", messages: "#", edit: "#" }}
      onDecision={fn()}
      onRecommendation={fn()}
      recommendations={recommendations}
    />
  );
}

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
  const src = `iframe.html?id=review-2026-12-15-round-3--${id}&viewMode=story`;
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
    id: "communication",
    title: "« Communication »: the poster and the press kits, apart from the night's to-dos",
    problem:
      "The poster and the acts' press kits sit with « Avant le concert », next to soundchecks and riders, but they're needed weeks earlier, to announce the concert. Each act's kit is also a button on its lineup row, which made its state hard to read.",
    proposal:
      "One « Communication » block: the poster, then each act's press kit, each line saying what's there or missing with its one action (« Ajouter l’affiche », « Demander », « Télécharger »). The poster leaves « Avant le concert » and the kit buttons leave the lineup rows. A: a card on the Aperçu, above « Avant le concert ». B: its own tab, between Aperçu and Candidatures.",
    refs: [
      "Mía, round 2026-12-15-2, notes 3 and 4: press kits and visuals are needed well before the concert, to communicate",
      "Benchmark venues.md §5, Turo « Next steps »: each line its state and its own button",
      "Benchmark venues.md §6, Luma: one page per event, tabs each with its own address",
    ],
    stacked: true,
    options: [
      { label: "Now: poster in « Avant le concert », kits on the lineup rows", content: <Frame id="comm-now" label="Aperçu" /> },
      { label: "A: a « Communication » card on the Aperçu", highlight: true, content: <Frame id="comm-section" label="Aperçu" /> },
      { label: "B: its own tab", content: pair({ id: "comm-tab", label: "Communication tab" }, { id: "comm-tab-overview", label: "Aperçu without poster and kits" }) },
    ],
  },
  {
    id: "recommendations",
    title: "Recommended acts, with the applications, up front",
    problem:
      "When an act on the bill recommends another for an open slot, the venue is notified but no screen shows it. There may be several, and they're close to applications: someone to look at, then offer the slot or not.",
    proposal:
      "Recommended acts join Candidatures, with « Recommandé par Les Marées ». Opening one says it hasn't applied, with « Proposer la place » (it gets the proposal and confirms like any act) or « Ignorer ». A: pinned at the top of « En attente » under « Recommandés pour cette date ». B: a « Recommandés » stage of its own, first, opened by default when there are some.",
    refs: [
      "Mía, round 2026-12-15-2, note 8: treat them like applications, but up front",
      "Benchmark venues.md §4, Wellfound / Homerun: one list, one applicant at a time",
      "Data: a Recommendation (pending_review) and approve_recommendation() exist; reading them on this screen comes with the decision",
    ],
    stacked: true,
    options: [
      { label: "A: pinned at the top of « En attente »", highlight: true, content: <Frame id="reco-pinned" label="Candidatures" /> },
      { label: "B: their own « Recommandés » stage", content: <Frame id="reco-stage" label="Candidatures" /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-15 Round 3",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-3",
    title: "Round 3: communication and recommended acts",
    date: "15 Dec 2026",
    intro:
      "The two things round 2 sent back: a place for the poster and press kits, needed weeks before the concert, and where recommended acts show. Real screens in French; open one full size to click it. Nothing is saved here.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

export const CommNow: Story = { render: () => <Overview /> };
export const CommSection: Story = {
  render: () => <Overview communication="section" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Communication" })).toBeVisible();
  },
};
export const CommTab: Story = {
  render: () => <CommunicationTab />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Communication" })).toHaveAttribute("aria-current", "page");
  },
};
export const CommTabOverview: Story = { render: () => <Overview communication="tab" /> };

export const RecoPinned: Story = {
  render: () => <Applicants recommendations="pinned" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Recommandés pour cette date")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Proposer la place" })).toBeVisible();
  },
};
export const RecoStage: Story = {
  render: () => <Applicants recommendations="stage" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tab", { name: /Recommandés/ })).toHaveAttribute("aria-selected", "true");
  },
};
