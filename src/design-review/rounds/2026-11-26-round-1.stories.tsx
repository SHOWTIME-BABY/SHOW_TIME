import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  EyeIcon,
  MapPinIcon,
  PhoneIcon,
  PlayIcon,
  SettingsIcon,
  VideoIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (26 Nov 2026): three visual calls on the artist side that no Wonder screen covers yet,
// made while applying Mía's 25 Nov decisions (commit f14614d).
// Decisions (26 Nov): 1. Accept: thumbnails. 2. Accept: the contact under the address. 3. Reject:
// keep the banner; acts rarely preview themselves as a venue, so a constant switch is load for nothing.

const videos = [
  { title: "Live at Le Grand Ampli", provider: "YouTube" },
  { title: "Sleepwalker (session)", provider: "Vimeo" },
];

function VideoRows() {
  return (
    <ul className="flex w-90 flex-col divide-y rounded-card bg-card">
      {videos.map((v) => (
        <li key={v.title} className="flex items-center gap-sm px-inset-md py-3">
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary"
          >
            <VideoIcon className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-body">{v.title}</span>
            <span className="text-caption text-muted-foreground">
              {v.provider}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function VideoThumbs() {
  return (
    <ul className="flex w-90 gap-sm overflow-x-auto [scrollbar-width:none]">
      {videos.map((v) => (
        <li key={v.title} className="w-64 flex-none">
          <a
            href="#"
            className="flex flex-col gap-1.5 rounded-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span
              aria-hidden
              className="relative flex aspect-video items-center justify-center rounded-card bg-gradient-to-br from-secondary to-muted"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-background/80">
                <PlayIcon className="size-4 fill-current" />
              </span>
            </span>
            <span className="truncate text-body">{v.title}</span>
            <span className="text-caption text-muted-foreground">
              {v.provider}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Address({ contact }: { contact?: boolean }) {
  return (
    <div className="flex flex-col divide-y">
      <div className="flex items-center gap-sm p-inset-md">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-secondary"
        >
          <MapPinIcon className="size-5 text-primary" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-body">118 Bd de Rochechouart, Paris</span>
          <span className="text-caption text-muted-foreground">
            Load in by the side door, rue Seveste
          </span>
        </span>
        <span className="shrink-0 text-label font-title text-primary">
          Directions
        </span>
      </div>
      {contact ? <Contact /> : null}
    </div>
  );
}

function Contact() {
  return (
    <div className="flex items-center justify-between gap-md p-inset-md">
      <div className="flex flex-col gap-0.5">
        <span className="text-caption text-muted-foreground">On the night</span>
        <span className="text-body">Tom, sound engineer</span>
      </div>
      <Button variant="outline" size="sm">
        <PhoneIcon aria-hidden />
        Call Tom
      </Button>
    </div>
  );
}

function ContactCard() {
  return (
    <div className="flex w-90 flex-col gap-md">
      <section className="rounded-card bg-card">
        <Address />
      </section>
      <p className="text-caption text-muted-foreground">
        … Running order, On stage …
      </p>
      <section className="rounded-card bg-card">
        <Contact />
      </section>
    </div>
  );
}

function ContactInGuide() {
  return (
    <div className="flex w-90 flex-col gap-md">
      <section className="rounded-card bg-card">
        <Address contact />
      </section>
      <p className="text-caption text-muted-foreground">
        … Running order, On stage …
      </p>
    </div>
  );
}

function VenueBanner() {
  return (
    <div className="flex w-90 flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm rounded-card border border-primary/40 px-4 py-3">
        <p className="flex items-start gap-2 text-label text-primary">
          <EyeIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          This is how venues see you when you apply.
        </p>
        <Button size="sm" variant="outline">
          Back to my profile
        </Button>
      </div>
      <p className="text-display-sm font-title">The Low End</p>
    </div>
  );
}

function VenueToggle() {
  return (
    <div className="flex w-90 flex-col gap-md">
      <div className="flex items-center justify-between">
        <div className="flex rounded-full border p-0.5 text-label font-title">
          <span className="rounded-full px-3 py-1.5 text-muted-foreground">
            Mine
          </span>
          <span className="rounded-full bg-secondary px-3 py-1.5">
            As a venue
          </span>
        </div>
        <SettingsIcon aria-hidden className="size-5" />
      </div>
      <p className="text-display-sm font-title">The Low End</p>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "profile-videos",
    title: "Videos on the Profile",
    problem:
      "Videos were added to the Profile (decision 25 Nov). No Wonder screen shows them.",
    proposal:
      "Option A (built): rows like Music, short and the same everywhere. Option B: video thumbnails in a row you swipe, which shows the band live but makes the Profile longer and needs a thumbnail from each provider.",
    refs: [
      "src/components/artist-app/artist-profile.tsx",
      "Mobbin benchmark artists.md §1 (Shazam rows, YouTube cards)",
    ],
    beforeLabel: "Option A: rows (built)",
    afterLabel: "Option B: thumbnails",
    before: <VideoRows />,
    after: <VideoThumbs />,
  },
  {
    id: "night-contact",
    title: "The contact for the night on the Gig page",
    problem:
      "The Gig page now shows who to call on the night (decision 25 Nov). It's its own card, after Running order and On stage, so you scroll to find it.",
    proposal:
      "Option A (built): its own card lower down. Option B: inside the guide card, right under the address, so arriving and calling someone sit together.",
    refs: ["src/components/artist-app/gig-page.tsx", "Screens / Artist / Gig"],
    beforeLabel: "Option A: own card (built)",
    afterLabel: "Option B: under the address",
    before: <ContactCard />,
    after: <ContactInGuide />,
  },
  {
    id: "see-as-venue",
    title: "“See as a venue” on the Profile",
    problem:
      "“See as a venue” shows the venue's applicant view of the act. A pink banner on top says so and has the way back.",
    proposal:
      "Option A (built): the banner, clear but loud. Option B: a “Mine / As a venue” switch in the header, quieter and quicker to flip back and forth.",
    refs: [
      "src/components/artist-app/artist-profile.tsx",
      "Screens / Artist / Profile",
    ],
    beforeLabel: "Option A: banner (built)",
    afterLabel: "Option B: switch in the header",
    before: <VenueBanner />,
    after: <VenueToggle />,
  },
];

const meta = {
  title: "Review/2026-11-26 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-26-round-1",
    title: "Round 1: Profile and Gig page",
    date: "26 Nov 2026",
    intro:
      "Three choices made while applying your 25 Nov decisions. The full screens are at Screens / Artist, and at /dev/artist/en in the app.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
