import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ThreadRow } from "./thread-row";

const meta = {
  title: "Showtime/ThreadRow",
  component: ThreadRow,
  args: {
    href: "#",
    unreadLabel: "unread",
    thread: {
      venueName: "Le Truskel",
      coverSrc: "/photos/at-the-mic.jpg",
      line: "Thu 24 Sept · Shortlisted",
      preview: "Could you do a 45-minute set? Soundcheck would be at 18:30.",
      time: "14:02",
      unread: true,
    },
  },
  decorators: [(Story) => <ul className="max-w-90"><li>{Story()}</li></ul>],
} satisfies Meta<typeof ThreadRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unread: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Le Truskel.*\(unread\)/ })).toBeVisible();
  },
};
export const Selected: Story = {
  args: { selected: true, thread: { venueName: "La Fabrique Sonore", line: "Mon 30 Nov · Shortlisted · You confirmed", preview: "You: 40 minutes works for us, see you at soundcheck.", time: "Yesterday" } },
};
