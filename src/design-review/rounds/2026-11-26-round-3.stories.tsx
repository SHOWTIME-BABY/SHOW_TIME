import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ApplicantRow } from "@/components/showtime/applicant-row";
import { Avatar } from "@/components/showtime/avatar";
import { ThreadRow } from "@/components/showtime/thread-row";
import { ReviewRound, type Proposal } from "../review-round";

// Round 3 (26 Nov 2026): cleanup pass 2 made one Avatar for the whole app. On the artist side acts
// were already round and venues square; on the venue side, acts were square photos.
// Decision (26 Nov): Accept, acts round everywhere (B).

const applicants = [
  { name: "Kiko & the Tides", photoSrc: "/photos/at-the-mic.jpg", meta: "Rock · 3 members", ago: "2 h" },
  { name: "Rue Oberkampf", meta: "Post-punk · 4 members", ago: "1 d", unseen: true },
  { name: "Mira Sol", meta: "Folk · solo", ago: "3 d", recommendedBy: "Recommended by Les Marées" },
];

// "Before" is the same component with the act's photo forced square, as it was.
function VenueSide({ square }: { square?: boolean }) {
  return (
    <div className={square ? "square-acts flex w-75 flex-col gap-md" : "flex w-75 flex-col gap-md"}>
      {square ? <style>{".square-acts .rounded-full { border-radius: var(--radius-sm) !important; }"}</style> : null}
      <span className="text-caption text-muted-foreground">Review applicants</span>
      <ul className="flex flex-col gap-1">
        {applicants.map((a, i) => (
          <li key={a.name}>
            <ApplicantRow applicant={a} selected={i === 0} unseenLabel="new" onSelect={() => {}} />
          </li>
        ))}
      </ul>
      <span className="text-caption text-muted-foreground">Confirm an act</span>
      <div className="flex items-center gap-sm rounded-card bg-card p-3">
        <Avatar kind="act" size="lg" name="Night Tram" />
        <span className="flex flex-col">
          <span className="text-body font-title">Night Tram</span>
          <span className="text-caption text-muted-foreground">Indie · 3 members</span>
        </span>
      </div>
    </div>
  );
}

function ArtistSide() {
  return (
    <div className="flex w-75 flex-col gap-md">
      <span className="text-caption text-muted-foreground">For comparison, the artist side: venues square</span>
      <ul>
        <li>
          <ThreadRow
            href="#"
            unreadLabel="unread"
            thread={{ venueName: "Le Grand Ampli", line: "Thu 24 Sept · Shortlisted", preview: "Could you do a 45-minute set?", time: "14:02", unread: true }}
          />
        </li>
      </ul>
      <span className="text-caption text-muted-foreground">…and acts round (running order)</span>
      <span className="flex items-center gap-sm">
        <Avatar kind="act" name="Velours" />
        <span className="text-body">Velours</span>
      </span>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "act-shape",
    title: "Acts round on the venue side too",
    problem: "On the artist side, acts are round and venues square. On the venue side (applicant list, Confirm an act), acts were square photos.",
    proposal:
      "Option B (built): acts round everywhere, so shape alone tells a band from a place, the same rule as the artist side. Option A: keep acts square on the venue side, where every row is an act anyway. Accept keeps B; for A, write it in the note.",
    refs: ["src/components/showtime/avatar.tsx", "Showtime/Avatar", "Wonder: Venue Desktop Applicant Review"],
    options: [
      { label: "A: square on the venue side (before)", content: <VenueSide square /> },
      { label: "B: round everywhere (built)", content: <VenueSide />, highlight: true },
      { label: "The artist side today", content: <ArtistSide /> },
    ],
  },
];

const meta = {
  title: "Review/2026-11-26 Round 3",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-26-round-3",
    title: "Round 3: avatar shape",
    date: "26 Nov 2026",
    intro: "One choice from the second cleanup pass. Every avatar is now one component (Showtime/Avatar).",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
