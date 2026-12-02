import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListCard } from "@/components/showtime/list-card";
import { SettingsRow } from "@/components/showtime/settings-row";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (3 Dec 2026): the "Delete…" button in Settings → Your data. The code draws it as an
// outline Button with a className colour override (src/components/settings/settings-sections.tsx),
// which the Button's own anti-patterns rule out, and Wonder can't show it (an instance's text
// colour can't be overridden, so Wonder shows a red border with white text). Whichever look wins
// becomes a named Button variant in code and in Wonder.

function DataCard({ deleteButton }: { deleteButton: React.ReactNode }) {
  return (
    <div className="w-full max-w-120">
      <ListCard aria-label="Your data">
        <SettingsRow
          title="Download your data"
          note="Your profile, Calls, applications and messages in one file. We email you a link within a day."
          action={
            <Button variant="outline" size="sm">
              <DownloadIcon aria-hidden />
              Request
            </Button>
          }
        />
        <SettingsRow
          title="Delete account"
          note="Your venue disappears from Showtime and your upcoming Calls are cancelled. This can't be undone."
          tone="destructive"
          action={deleteButton}
        />
      </ListCard>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "delete-button",
    title: "The “Delete…” button in Your data",
    problem:
      "The button that opens the delete dialog is an outline Button recoloured with a className (red border and text). That's a one-off the Button rules forbid, and Wonder can't draw it: there it shows a red border with white text.",
    proposal:
      "Pick the look; it then becomes a Button variant (code + Wonder) instead of an override. A (recommended): red outline, as built, so the row reads as dangerous before the dialog. B: plain outline like Request; the red title and the dialog's red button carry the warning. C: red text only, lighter, no border.",
    refs: [
      "src/components/settings/settings-sections.tsx (DataSection)",
      "src/components/ui/button.meta.ts (anti-pattern: colour via className)",
      "Wonder: Venue Desktop Settings, Venue Mobile Settings",
      "src/components/showtime/delete-account-dialog.tsx (the red Delete button stays as is)",
    ],
    options: [
      {
        label: "A: red outline (as built)",
        highlight: true,
        content: (
          <DataCard
            deleteButton={
              <Button variant="outline" size="sm" className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive">
                Delete…
              </Button>
            }
          />
        ),
      },
      {
        label: "B: plain outline",
        content: (
          <DataCard
            deleteButton={
              <Button variant="outline" size="sm">
                Delete…
              </Button>
            }
          />
        ),
      },
      {
        label: "C: red text, no border",
        content: (
          <DataCard
            deleteButton={
              <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                Delete…
              </Button>
            }
          />
        ),
      },
    ],
  },
];

const meta = {
  title: "Review/2026-12-03 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-03-round-1",
    title: "Round 1: the Delete button",
    date: "3 Dec 2026",
    intro: "One decision: how the button that opens “Delete account” looks in Settings. Whatever you pick becomes a Button variant, so Wonder can show it too.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
