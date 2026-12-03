import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, waitFor } from "storybook/test";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "./onboarding-shell";
import { BasicsStep } from "./basics-step";

const meta = {
  title: "Screens/Venue onboarding/Basics",
  component: BasicsStep,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueOnboardingCopy("en"),
    defaultValues: { name: "La Dame de Canton", venueType: "bar" },
    onContinue: fn(),
  },
  decorators: [
    (Story, { args }) => (
      <OnboardingShell copy={args.copy} current={0} saveAndExitHref="#">
        {Story()}
      </OnboardingShell>
    ),
  ],
} satisfies Meta<typeof BasicsStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Prefilled: Story = {};

export const French: Story = { args: { copy: venueOnboardingCopy("fr") } };

// Only the name is required: continuing without one shows the error and keeps the venue on the step.
export const MissingName: Story = {
  args: { defaultValues: {} },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Continue to photos" }));
    await expect(await canvas.findByText("Your venue needs a name.")).toBeVisible();
    await expect(canvas.getByLabelText("Venue name")).toHaveFocus();
    await expect(args.onContinue).not.toHaveBeenCalled();
  },
};

export const InvalidCapacity: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText("Capacity"), "abc");
    await userEvent.click(canvas.getByRole("button", { name: "Continue to photos" }));
    await expect(await canvas.findByText("Capacity is a number of people, above 0.")).toBeVisible();
    await expect(args.onContinue).not.toHaveBeenCalled();
  },
};

export const Continues: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText("Capacity"), "250");
    await userEvent.click(canvas.getByRole("button", { name: "Continue to photos" }));
    await expect(args.onContinue).toHaveBeenCalledWith(
      expect.objectContaining({ name: "La Dame de Canton", venueType: "bar", capacity: "250" }),
    );
  },
};

// The address is suggested as you type; picking one shows the town artists will see and saves its position.
export const PicksAnAddress: Story = {
  args: {
    searchAddresses: async () => [
      { name: "65 Boulevard Ornano", area: "75018 Paris", fill: "65 Boulevard Ornano, 75018 Paris", town: "Paris 18e", lat: 48.894, lng: 2.348 },
    ],
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Address" }), "65 bd ornano");
    await waitFor(() => expect(canvas.getByRole("listbox", { name: "Addresses" })).toBeVisible());
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByText(/Paris 18e: the town artists see/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Continue to photos" }));
    await expect(args.onContinue).toHaveBeenCalledWith(
      expect.objectContaining({ address: "65 Boulevard Ornano, 75018 Paris", place: { town: "Paris 18e", lat: 48.894, lng: 2.348 } }),
    );
  },
};
