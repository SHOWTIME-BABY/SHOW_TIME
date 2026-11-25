import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MusicIcon, PlayIcon } from "lucide-react";
import { StatusBadge } from "@/components/showtime/status-badge";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (25 Nov 2026): Review applicants. Where the Wonder screen shows something the data
// model doesn't hold, or names a status differently from ADR 0004.
// Decisions (25 Nov): 1. Shortlisted everywhere (applied, ADR 0004 updated). 2. Option A, what the
// data holds. 3. Later: video first would keep the listen links, and show videos then photos.

function StageChip({ label }: { label: string }) {
  return <span className="flex h-8 w-fit items-center rounded-full border border-foreground bg-secondary px-3 text-label font-title">{label}</span>;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-card bg-card p-3">
      <span className="text-title-sm font-strong">{value}</span>
      <span className="text-caption text-muted-foreground">{label}</span>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "shortlisted-label",
    title: "“Retained” or “Shortlisted”",
    problem:
      "The stage tab says Shortlisted (Wonder, and the 21 Nov decision on what artists are told). But the status badge still says Retained, as ADR 0004 says. That's one status with two names, which ADR 0005 rules out.",
    proposal:
      "Option B: call it Shortlisted everywhere, badge included, and update ADR 0004. In French: Présélectionné·e. The stored value stays `retained`.",
    refs: ["design-system/adr/0004-status-vocabulary.md", "design-system/adr/0005-one-name-per-thing.md", "docs/context.md (2026-11-21)"],
    beforeLabel: "Option A: as now, two names",
    afterLabel: "Option B: Shortlisted everywhere",
    before: (
      <div className="flex flex-col gap-sm">
        <StageChip label="Shortlisted 1" />
        <StatusBadge group="application" status="retained" lang="en" />
      </div>
    ),
    after: (
      <div className="flex flex-col gap-sm">
        <StageChip label="Shortlisted 1" />
        <span className="inline-flex w-fit items-center gap-xs rounded-full border border-status-application-retained px-2 py-0.5 text-caption font-title text-status-application-retained">
          Shortlisted
        </span>
      </div>
    ),
  },
  {
    id: "artist-stats",
    title: "The three numbers under the act's name",
    problem:
      "Wonder shows gigs played, monthly listeners and home city. Profiles only hold previous gigs (self-reported) and home city. Monthly listeners would need a Spotify connection.",
    proposal:
      "Option A (built): previous gigs and home city, from data we have. Option B: add monthly listeners later, once artists can connect Spotify.",
    refs: ["docs/data-model.md (ArtistProfile)", "Wonder: Venue Desktop Applicant Review"],
    beforeLabel: "Option A: what we have (built)",
    afterLabel: "Option B: as in Wonder",
    before: (
      <div className="grid w-80 grid-cols-2 gap-2">
        <Stat value="4" label="previous gigs" />
        <Stat value="Paris" label="based in" />
      </div>
    ),
    after: (
      <div className="grid w-80 grid-cols-3 gap-2">
        <Stat value="38" label="gigs played" />
        <Stat value="1.2k" label="monthly listeners" />
        <Stat value="Paris" label="based in" />
      </div>
    ),
  },
  {
    id: "media",
    title: "Videos or photos at the top",
    problem:
      "Wonder opens on a live video (“1 of 3 videos”). Profiles hold photos and Spotify / SoundCloud / Bandcamp links, but no video.",
    proposal:
      "Option A (built): the act's photos at the top, with “Listen on Bandcamp” links beside them. Option B: add YouTube / Vimeo links to profiles and show a video first, as in Wonder. That changes the artist onboarding too.",
    refs: ["docs/data-model.md (ArtistProfile.music_embeds)", "Mobbin benchmark venues.md §4 (Deputy: media first)"],
    beforeLabel: "Option A: photos + listen links (built)",
    afterLabel: "Option B: video first",
    before: (
      <div className="flex w-96 flex-col gap-2">
        <div className="relative aspect-video overflow-hidden rounded-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/at-the-mic.jpg" alt="" className="size-full object-cover" />
          <span className="absolute bottom-3 left-3 rounded-sm bg-background/70 px-2.5 py-1 text-caption">1 of 2 photos</span>
        </div>
        <span className="flex items-center gap-sm rounded-card bg-card p-3 text-label font-title">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <MusicIcon aria-hidden className="size-4" />
          </span>
          Listen on Bandcamp
        </span>
      </div>
    ),
    after: (
      <div className="relative aspect-video w-96 overflow-hidden rounded-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/bass-in-the-haze.jpg" alt="" className="size-full object-cover" />
        <span className="absolute top-1/2 left-1/2 flex size-16 -translate-1/2 items-center justify-center rounded-full bg-background/70">
          <PlayIcon aria-hidden className="size-6" />
        </span>
        <span className="absolute bottom-3 left-3 rounded-sm bg-background/70 px-2.5 py-1 text-caption">1 of 3 videos</span>
        <span className="absolute right-3 bottom-3 rounded-sm bg-background/70 px-2.5 py-1 text-caption">Live at Le Pop-Up · 2:48</span>
      </div>
    ),
  },
];

const meta = {
  title: "Review/2026-11-25 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-25-round-1",
    title: "Round 1: Review applicants",
    date: "25 Nov 2026",
    intro: "Three places where the Wonder screen and the data disagree. The full screen is at Screens / Review applicants.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
