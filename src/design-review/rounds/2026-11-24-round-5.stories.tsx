"use client";

import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckIcon, CircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { ReviewRound, type Proposal } from "../review-round";

// Round 5 (24 Nov 2026): choices in the venue onboarding Review & publish step that the Wonder screen doesn't show.
//
// Decisions (Mía, 24 Nov 2026): 1. Edit links on the summary, accepted (built).
// 2. Publish under the summary, rejected: its height would change with the content, so buttons
//    would sit at different heights from step to step. All four steps now share a bottom action
//    bar (StepActions), stuck to the bottom of the screen when the step is longer than it.

const t = venueOnboardingCopy("en").review;
const rows = [
  { done: true, text: "La Dame de Canton · Bar · Paris 12e · 250 capacity" },
  { done: true, text: "2 photos, cover chosen" },
  { done: true, text: "7 items on stage, 3 with exact models" },
  { done: false, text: t.links },
];

function Summary({ withEdit }: { withEdit?: boolean }) {
  return (
    <ul className="flex flex-col gap-sm rounded-card bg-background p-inset-md">
      {rows.map((row) => (
        <li key={row.text} className="flex items-start justify-between gap-md text-label">
          <span className="flex items-start gap-sm">
            {row.done ? (
              <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            ) : (
              <CircleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            )}
            <span className={row.done ? undefined : "text-muted-foreground"}>{row.text}</span>
          </span>
          {withEdit && row.done && (
            <a href="#" aria-label={`${t.edit}: ${row.text}`} className="shrink-0 text-caption text-muted-foreground underline underline-offset-2">
              {t.edit}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function Publish() {
  return (
    <div className="flex flex-col items-center gap-sm">
      <Button size="lg" className="w-full">
        {t.publish}
      </Button>
      <p className="text-center text-caption text-muted-foreground">{t.publishNote}</p>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "edit-links",
    title: "Edit links on the summary",
    problem: "In Wonder the summary is read-only: to change something you go back through the step list on the left (or the top bar on phones).",
    proposal: "Add a small Edit link on each filled-in row, going straight to that step. It's the quickest fix when the venue spots a mistake while reviewing.",
    refs: ["src/components/venue-onboarding/review-step.tsx", "Wonder: Venue Onboarding Review"],
    beforeLabel: "Wonder (no links)",
    afterLabel: "With Edit links (built)",
    before: <Summary />,
    after: <Summary withEdit />,
  },
  {
    id: "publish-position",
    title: "Where the Publish button sits",
    problem: "In Wonder, Publish is pinned to the bottom of the page, far below a short summary. On a tall screen that leaves a big empty gap.",
    proposal: "Put it right under the summary (built), where the eye already is. Option A keeps Wonder's layout.",
    refs: ["Wonder: Venue Onboarding Review"],
    beforeLabel: "Option A: pinned to the bottom",
    afterLabel: "Option B: under the summary (built)",
    before: (
      <div className="flex min-h-96 flex-col gap-md">
        <Summary />
        <div className="mt-auto">
          <Publish />
        </div>
      </div>
    ),
    after: (
      <div className="flex min-h-96 flex-col gap-md">
        <Summary withEdit />
        <Publish />
      </div>
    ),
  },
];

const meta = {
  title: "Review/2026-11-24 Round 5",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-24-round-5",
    title: "Round 5: the Review & publish step",
    date: "24 Nov 2026",
    intro:
      "Two choices on the last venue onboarding step that the Wonder screen doesn't cover. Accept to keep what's built, or Reject and say what you prefer.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
