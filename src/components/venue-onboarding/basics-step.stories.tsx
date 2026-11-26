import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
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
