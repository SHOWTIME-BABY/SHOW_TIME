import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "./onboarding-shell";
import { ReviewPreview, ReviewStep, type ReviewData } from "./review-step";

const complete: ReviewData = {
  name: "La Dame de Canton",
  venueTypeLabel: "Bar",
  city: "Paris 13e",
  capacity: 250,
  description: "Free-entry rock bar near Bastille, live music six nights a week.",
  photos: [{ src: "/photos/bass-in-the-haze.jpg" }, { src: "/photos/at-the-mic.jpg" }],
  ticked: [
    { id: "vocal-mic-dynamic", label: "Vocal mic - dynamic" },
    { id: "full-drum-kit", label: "Full drum kit" },
  ],
  gear: { "vocal-mic-dynamic": [{ id: "g1", brand: "Shure", model: "SM58", quantity: 6, note: "" }] },
};

const meta = {
  title: "Screens/Venue onboarding/Review",
  component: ReviewStep,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueOnboardingCopy("en"),
    venue: complete,
    editHrefs: { basics: "#basics", photos: "#photos", stage: "#stage" },
    onPublish: fn(),
  },
  decorators: [
    (Story, { args }) => (
      <OnboardingShell
        copy={args.copy}
        current={3}
        saveAndExitHref="#"
        aside={
          <div className="hidden xl:block">
            <ReviewPreview copy={args.copy} venue={args.venue} />
          </div>
        }
      >
        {Story()}
      </OnboardingShell>
    ),
  ],
} satisfies Meta<typeof ReviewStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Complete: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText("2 items on stage, 1 with exact models")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Edit: 2 photos, cover chosen" })).toHaveAttribute("href", "#photos");
    await userEvent.click(canvas.getByRole("button", { name: "Publish and post my first Call" }));
    await expect(args.onPublish).toHaveBeenCalled();
  },
};

// Only the name is required: the optional parts say so and can still be published.
export const OnlyTheBasics: Story = {
  args: { venue: { name: "La Péniche Lune", photos: [], ticked: [], gear: {} } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No photos yet (you can add them later)")).toBeVisible();
    await expect(canvas.getByText("Nothing ticked on stage yet (you can add it later)")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Publish and post my first Call" })).toBeEnabled();
  },
};

export const French: Story = { args: { copy: venueOnboardingCopy("fr"), venue: { ...complete, venueTypeLabel: "Bar" } } };
