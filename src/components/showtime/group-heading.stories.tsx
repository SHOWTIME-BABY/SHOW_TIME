import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { GroupHeading } from "./group-heading";

const meta = {
  title: "Showtime/GroupHeading",
  component: GroupHeading,
  args: { children: "Applied, no messages yet", count: 3 },
  decorators: [(Story) => <div className="max-w-90">{Story()}</div>],
} satisfies Meta<typeof GroupHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithCount: Story = {};
export const Highlight: Story = {
  args: { children: "Waiting on you", count: 2, highlight: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Waiting on you 2" })).toBeVisible();
  },
};
export const NoCount: Story = { args: { as: "h3", children: "December 2026", count: undefined } };
