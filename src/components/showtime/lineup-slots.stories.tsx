import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LineupSlots } from "./lineup-slots";

const meta = {
  title: "Showtime/LineupSlots",
  component: LineupSlots,
  args: { total: 3, confirmed: 1, shortlisted: 1, label: "1 of 3 acts confirmed" },
} satisfies Meta<typeof LineupSlots>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Partial: Story = {};
export const Open: Story = { args: { confirmed: 0, shortlisted: 0, label: "0 of 3 acts confirmed" } };
export const Complete: Story = { args: { confirmed: 3, shortlisted: 0, label: "3 of 3 acts confirmed" } };
// More shortlisted than open slots: only the open ones are outlined.
export const MoreShortlistedThanSlots: Story = { args: { total: 2, confirmed: 1, shortlisted: 4, label: "1 of 2 acts confirmed" } };
