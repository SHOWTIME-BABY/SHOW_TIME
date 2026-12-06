import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ProfileCompletion } from "./profile-completion";

const meta = {
  title: "Showtime/ProfileCompletion",
  component: ProfileCompletion,
  args: { percent: 60, label: "Profile 60% complete", hint: "Next: add photos of the stage." },
  decorators: [(Story) => <div className="max-w-68">{Story()}</div>],
} satisfies Meta<typeof ProfileCompletion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Halfway: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Profile 60% complete" })).toHaveAttribute("aria-valuenow", "60");
  },
};
export const Complete: Story = { args: { percent: 100, label: "Profile 100% complete", hint: "Your profile is complete." } };
