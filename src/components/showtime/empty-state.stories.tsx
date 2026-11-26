import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./empty-state";

const meta = {
  title: "Showtime/EmptyState",
  component: EmptyState,
  args: { children: "No applications yet. When you apply to a Call, it shows up here." },
  decorators: [(Story) => <div className="max-w-90">{Story()}</div>],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PageWithAction: Story = {
  args: { action: <Button variant="outline">Browse Calls</Button> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Browse Calls" })).toBeVisible();
  },
};
export const Page: Story = { args: { children: "No conversations yet." } };
export const Inline: Story = { args: { size: "inline", children: "No act matches “salt”." } };
