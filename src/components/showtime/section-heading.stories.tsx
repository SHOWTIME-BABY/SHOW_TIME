import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { UsersIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

const meta = {
  title: "Showtime/SectionHeading",
  component: SectionHeading,
  args: { children: "Music" },
  decorators: [(Story) => <div className="max-w-90">{Story()}</div>],
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const Aside: Story = {
  args: { children: "Lineup", aside: "4 people" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Lineup , 4 people" })).toBeVisible();
  },
};
export const IconAndTrailing: Story = {
  args: { children: "Who's playing", icon: UsersIcon, trailing: <span className="text-label text-muted-foreground">2 of 3</span> },
};
