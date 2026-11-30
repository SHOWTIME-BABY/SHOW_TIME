import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { StepProgress } from "./step-progress";

const meta = {
  title: "Showtime/StepProgress",
  component: StepProgress,
  args: { current: 2, total: 5, label: "2 of 5" },
  decorators: [(Story) => <div className="max-w-90">{Story()}</div>],
} satisfies Meta<typeof StepProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SecondStep: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "2 of 5" })).toHaveAttribute("aria-valuenow", "2");
  },
};
export const LastStep: Story = { args: { current: 5, label: "5 of 5" } };
