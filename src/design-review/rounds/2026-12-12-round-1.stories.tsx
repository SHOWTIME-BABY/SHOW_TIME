import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { applicantsCopy } from "@/i18n/app/applicants";
import { sampleVenueGig } from "@/app/dev/fixtures/venue-gig";
import { sampleApplications, sampleCall } from "@/app/dev/fixtures/applicants";
import { GigOverview } from "@/components/venue-gig/gig-overview";
import { ReviewApplicants } from "@/components/applicants/review-applicants";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (12 Dec 2026): two choices made while wiring the booking loop to real data (sprint 4),
// that Wonder doesn't show. Every screen is the real component in French with sample data.

const now = new Date("2026-09-01T12:00:00Z");

function Overview({ times }: { times: boolean }) {
  return <GigOverview copy={venueGigCopy("fr")} lang="fr" gig={sampleVenueGig("fr", "#")} onReorder={fn()} onSetTimes={times ? async () => true : undefined} proposed={{ suggestTimes: false, order: false, lineupOrder: false, perActLength: false, rememberTimes: false, communication: false }} />;
}

function Applicants() {
  return (
    <ReviewApplicants
      copy={applicantsCopy("fr")}
      lang="fr"
      call={sampleCall("fr")}
      applications={sampleApplications("fr", now)}
      now={now.toISOString()}
      hrefs={{ overview: "#", messages: "#", edit: "#" }}
      onDecision={fn()}
    />
  );
}

// A story of this round, at laptop size (1280 × 860), shrunk to fit its column.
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
  const src = `iframe.html?id=review-2026-12-12-round-1--${id}&viewMode=story`;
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

const proposals: Proposal[] = [
  {
    id: "set-times",
    title: "How the venue sets set and soundcheck times",
    problem:
      "Wonder's Overview shows each act's set time and soundcheck, but no way to change them. On real data a new act lands on the bill with no time (« Horaire à fixer »), so the venue needs somewhere to set them.",
    proposal:
      "A « Fixer les horaires » button beside « 0 sur 2 groupes confirmés » opens one dialog with every confirmed act in running order: a set time and a soundcheck for each, empty if not decided yet. One place, one save, and the acts see it on their Gig page. Moving an act in the running order keeps each slot's time, as before.",
    beforeLabel: "Wonder: times shown, no way to set them",
    afterLabel: "Built: « Fixer les horaires » dialog",
    before: <Frame id="times-wonder" label="Overview, laptop (as in Wonder)" />,
    after: <Frame id="times-dialog" label="Overview, laptop: « Fixer les horaires » clicked" />,
    refs: ["src/components/venue-gig/gig-overview.tsx (SetTimesDialog)", "Wonder: Venue Desktop Gig Page", "booking_artists.set_time, soundcheck_time (the venue may update them)"],
  },
  {
    id: "no-undo-confirmed",
    title: "No « Annuler » once an act is confirmed",
    problem:
      "Every decision in Candidatures shows a toast with « Annuler » for a few seconds. When the venue confirms an act that had already said yes, the act is on the bill straight away and has been told « Vous êtes dans la programmation ».",
    proposal:
      "That one toast has no « Annuler »: undoing it would take a gig back from an act that was just told they're playing. If the plans change, the act drops out or you write to them. Shortlist, offer and « Non retenu » keep their « Annuler » (it also takes back the act's notice if they haven't read it yet).",
    beforeLabel: "Shortlist: toast with « Annuler »",
    afterLabel: "Confirm an act who said yes: no « Annuler »",
    before: <Frame id="undo-shortlist" label="Candidatures, laptop: an act shortlisted" />,
    after: <Frame id="undo-confirmed" label="Candidatures, laptop: Night Tram confirmed from the shortlist" />,
    refs: ["src/components/applicants/review-applicants.tsx (the toast's `final`)", "supabase/migrations/20261212180000_booking_loop_undo.sql (undo_shortlist, withdraw_offer, undo_decline)"],
  },
];

const meta = {
  title: "Review/2026-12-12 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-12-round-1",
    title: "Round 1: the booking loop on real data",
    date: "12 Dec 2026",
    intro:
      "Applying, the Applicants tab, both sides confirming, the Gig page and dropping out now run on real data under /dev/app/<lang>/. Two things weren't in Wonder, so they're built one way and shown here. Open a screen full size to try it.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

export const TimesWonder: Story = { render: () => <Overview times={false} /> };

export const TimesDialog: Story = {
  render: () => <Overview times />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Modifier les horaires" }));
    await expect(await screen.findByRole("dialog")).toBeInTheDocument();
  },
};

export const UndoShortlist: Story = {
  render: () => <Applicants />,
  play: async ({ canvas }) => {
    await userEvent.keyboard("s");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Annuler" })).toBeVisible());
  },
};

export const UndoConfirmed: Story = {
  render: () => <Applicants />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: /Présélectionnées/ }));
    await userEvent.keyboard("c");
    await userEvent.click(await screen.findByRole("button", { name: "Confirmer Night Tram" }));
    // Decided 14 Dec 2026: the confirm is now held a few seconds with « Annuler », so this shows it.
    await expect(canvas.getByRole("button", { name: "Annuler" })).toBeVisible();
  },
};
