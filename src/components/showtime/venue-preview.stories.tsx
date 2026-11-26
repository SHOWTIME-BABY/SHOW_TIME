import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { VenuePreview } from "./venue-preview";

const t = venueOnboardingCopy("en").review;
const copy = { label: t.preview, onStage: t.onStage, more: t.more, noPhoto: t.noPhoto };

const meta = {
  title: "Showtime/VenuePreview",
  component: VenuePreview,
  args: {
    copy,
    venue: {
      name: "La Dame de Canton",
      details: "Bar · Paris 13e · 250 capacity",
      description: "Free-entry rock bar near Bastille, live music six nights a week.",
      coverSrc: "/photos/bass-in-the-haze.jpg",
      onStage: ["Main PA speakers (tops)", "Behringer X32", "Shure SM58 ×6", "Wedge monitors", "Fender Twin Reverb ×2", "Full drum kit", "Mic stands"],
    },
  },
  decorators: [(Story) => <div className="max-w-80">{Story()}</div>],
} satisfies Meta<typeof VenuePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {};
export const NoPhotoNoStage: Story = {
  args: { venue: { name: "La Péniche Lune", details: "Concert hall · Paris 13e", onStage: [] } },
};
