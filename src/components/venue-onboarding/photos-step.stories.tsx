import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "./onboarding-shell";
import { PhotosStep, PhotoTips } from "./photos-step";

const meta = {
  title: "Screens/Venue onboarding/Photos",
  component: PhotosStep,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueOnboardingCopy("en"),
    backHref: "#",
    defaultPhotos: [
      { id: "a", src: "/photos/bass-in-the-haze.jpg" },
      { id: "b", src: "/photos/at-the-mic.jpg" },
    ],
    onContinue: fn(),
  },
  decorators: [
    (Story, { args }) => (
      <OnboardingShell copy={args.copy} current={1} saveAndExitHref="#" aside={<PhotoTips copy={args.copy} />}>
        {Story()}
      </OnboardingShell>
    ),
  ],
} satisfies Meta<typeof PhotosStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithPhotos: Story = {};
export const NoPhotosYet: Story = { args: { defaultPhotos: [] } };
export const French: Story = { args: { copy: venueOnboardingCopy("fr") } };

// Refused files are named with the reason; accepted ones join the grid.
export const RefusesWrongFiles: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByLabelText<HTMLInputElement>("+ Add photos");
    const heic = new File(["x"], "flyer.heic", { type: "image/heic" });
    const png = new File(["x"], "stage.png", { type: "image/png" });
    // Set the files directly: the picker's accept filter would hide the HEIC file we want refused.
    const files = new DataTransfer();
    files.items.add(heic);
    files.items.add(png);
    input.files = files.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(await canvas.findByText("flyer.heic isn't a JPEG, PNG, WebP or AVIF file.")).toBeVisible();
    await expect(canvas.getAllByRole("img")).toHaveLength(3);
    await userEvent.click(canvas.getByRole("button", { name: "Continue to your stage" }));
    await expect(args.onContinue).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ file: png })]));
  },
};
