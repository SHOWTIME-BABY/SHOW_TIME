import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { ApplicantRow } from "./applicant-row";

const meta = {
  title: "Showtime/ApplicantRow",
  component: ApplicantRow,
  args: {
    applicant: { name: "The Low End", photoSrc: "/photos/at-the-mic.jpg", meta: "Indie · 4 members", ago: "2 d", unseen: true },
    unseenLabel: "new",
    onSelect: fn(),
  },
  decorators: [(Story) => <ul className="max-w-75"><li>{Story()}</li></ul>],
} satisfies Meta<typeof ApplicantRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unseen: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /The Low End \(new\)/ }));
    await expect(args.onSelect).toHaveBeenCalled();
  },
};
export const Selected: Story = { args: { selected: true, applicant: { name: "The Low End", photoSrc: "/photos/at-the-mic.jpg", meta: "Indie · 4 members", ago: "2 d" } } };
export const RecommendedNoPhoto: Story = {
  args: { applicant: { name: "Mira Sol", meta: "Folk · solo", ago: "3 d", unseen: true, recommendedBy: "Recommended by Les Marées" } },
};
