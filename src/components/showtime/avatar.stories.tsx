import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Avatar } from "./avatar";

const meta = {
  title: "Showtime/Avatar",
  component: Avatar,
  args: { name: "Kiko & the Tides", kind: "act" },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ActPhoto: Story = { args: { src: "/photos/at-the-mic.jpg", size: "lg" } };
export const ActInitials: Story = {
  args: { size: "lg" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent("KT");
  },
};
export const VenueInitials: Story = { args: { name: "Le Grand Ampli", kind: "venue", size: "xl" } };
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-sm">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
