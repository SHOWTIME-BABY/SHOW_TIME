import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { AppLogo } from "./app-logo";

const meta = {
  title: "Showtime/AppLogo",
  component: AppLogo,
} satisfies Meta<typeof AppLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Showtime")).toHaveClass("sr-only");
  },
};
export const Stacked: Story = { args: { layout: "stacked" } };
export const IconOnly: Story = { args: { layout: "icon" } };
