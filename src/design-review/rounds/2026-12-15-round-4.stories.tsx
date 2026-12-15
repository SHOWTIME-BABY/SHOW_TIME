import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HandshakeIcon, MessageSquareQuoteIcon, SendIcon, ThumbsUpIcon, UsersIcon, type LucideIcon } from "lucide-react";
import { expect, fn } from "storybook/test";
import { applicantsCopy } from "@/i18n/app/applicants";
import { sampleApplications, sampleCall } from "@/app/dev/fixtures/applicants";
import { ApplicantRow } from "@/components/showtime/applicant-row";
import { ReviewApplicants } from "@/components/applicants/review-applicants";
import type { ReviewApplication } from "@/components/applicants/types";
import { ReviewRound, type Proposal } from "../review-round";

// Round 4 (15 Dec 2026): the last open point of round 2026-12-15-3, the icon on recommended acts.
// Real ApplicantRow rows, in French, as they sit at the top of « En attente ».
//
// Benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11/):
// - venues.md §4 (Wellfound / Homerun review): « Recommended by <artist on the bill> » as a label in
//   the same list, one applicant at a time. The label carries the meaning; the icon only marks it.

const t = applicantsCopy("fr");
const now = new Date("2026-09-01T12:00:00Z");
const apps = sampleApplications("fr", now);
const recommended: ReviewApplication[] = [
  { ...apps[0], id: "rec-night-tram", status: "pending", unseen: true, recommendationOnly: true, recommendedBy: "Les Marées", artist: { ...apps[0].artist, name: "Night Tram" } },
  { ...apps[1], id: "rec-lune-basse", status: "pending", unseen: true, recommendationOnly: true, recommendedBy: "The Low End", artist: { ...apps[1].artist, name: "Lune Basse" } },
];

/** The top of « En attente »: two recommended acts, then an application, with one icon. */
function Rows({ icon }: { icon: LucideIcon | null }) {
  return (
    <div className="flex max-w-sm flex-col gap-1 rounded-card bg-background p-2">
      <p className="px-2 pb-1 text-caption font-title text-muted-foreground">{t.list.recommendedGroup}</p>
      {recommended.map((a, i) => (
        <ApplicantRow
          key={a.id}
          selected={i === 0}
          applicant={{ name: a.artist.name, photoSrc: a.artist.photos[0], meta: "Indie · 3 personnes", ago: "2 h", unseen: true, recommendedBy: t.list.recommendedBy.replace("{name}", a.recommendedBy!) }}
          unseenLabel={t.list.unseen}
          onSelect={fn()}
          recommendedIcon={icon}
        />
      ))}
      <p className="px-2 pt-3 pb-1 text-caption font-title text-muted-foreground">{t.list.applicationsGroup}</p>
      <ApplicantRow applicant={{ name: apps[2].artist.name, photoSrc: apps[2].artist.photos[0], meta: "Garage · 4 personnes", ago: "1 j" }} unseenLabel={t.list.unseen} onSelect={fn()} />
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "recommended-icon",
    title: "The icon on recommended acts",
    problem:
      "Round 3 put the thumbs-up in place of the sparkle, which read as « AI ». A thumbs-up can also read as « liked » or « approved by Showtime », when it's another band on the bill vouching for this one.",
    proposal:
      "An icon that says « one band passing on another »: A a handshake (an introduction between two parties), B a speech quote (word of mouth), C two people (a band vouching for a band), E a paper plane (passed on, sent your way), or D no icon, the coloured « Recommandé par Les Marées » line alone.",
    refs: [
      "Mía, round 2026-12-15-3, note 2: the AI icon is irrelevant here",
      "Benchmark venues.md §4, Wellfound / Homerun: « Recommended by » as a label in the same list",
      "Elsewhere the sparkle stays where Showtime itself suggests something (the suggested set times)",
    ],
    options: [
      { label: "Now: thumbs-up", content: <Rows icon={ThumbsUpIcon} /> },
      { label: "A: handshake", highlight: true, content: <Rows icon={HandshakeIcon} /> },
      { label: "B: speech quote (word of mouth)", content: <Rows icon={MessageSquareQuoteIcon} /> },
      { label: "C: two people", content: <Rows icon={UsersIcon} /> },
      { label: "E: paper plane (passed on, sent your way)", content: <Rows icon={SendIcon} /> },
      { label: "D: no icon, the line alone", content: <Rows icon={null} /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-15 Round 4",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-4",
    title: "Round 4: the icon on recommended acts",
    date: "15 Dec 2026",
    intro:
      "The last point of round 3: which icon marks an act recommended by a band on the bill. Real list rows in French, as they sit at the top of « En attente ». Nothing is saved here.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// Option A in the whole Candidatures screen, for context.
export const HandshakeInContext: Story = {
  render: () => (
    <ReviewApplicants
      copy={t}
      lang="fr"
      call={sampleCall("fr")}
      applications={[...recommended, ...apps]}
      now={now.toISOString()}
      hrefs={{ overview: "#", messages: "#", edit: "#" }}
      onDecision={fn()}
      onRecommendation={fn()}
      recommendedIcon={HandshakeIcon}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Recommandés pour cette date")).toBeVisible();
  },
};
