import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { NotificationRow } from "./notification-row";

const meta = {
  title: "Showtime/NotificationRow",
  component: NotificationRow,
  args: {
    unreadLabel: "unread",
    notification: {
      title: "Le Grand Ampli shortlisted you",
      detail: "Indie concert · Tue 15 Sept",
      time: "2h",
      unread: true,
      label: { text: "Shortlisted", tone: "accent" },
      image: { name: "Le Grand Ampli", src: "/photos/at-the-mic.jpg" },
      action: { label: "Confirm availability", href: "#" },
    },
  },
  decorators: [(Story) => <ul className="max-w-100"><li>{Story()}</li></ul>],
} satisfies Meta<typeof NotificationRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ArtistUnread: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("(unread)", { exact: false })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: /^Confirm availability ?: Le Grand Ampli shortlisted you/ })).toBeVisible();
  },
};
export const ArtistClosingSoon: Story = {
  args: {
    notification: { title: "Applications close tomorrow", detail: "La Fabrique Sonore · Sat 26 Sept", time: "3d", label: { text: "Closing soon", tone: "warning" }, image: { name: "La Fabrique Sonore" }, action: { label: "Apply", href: "#" } },
  },
};
export const VenueRow: Story = {
  args: { href: "#", notification: { title: "Kiko & the Tides applied", detail: "Indie concert · Tue 15 Sept", time: "2h", unread: true } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Kiko & the Tides applied \(unread\)/ })).toBeVisible();
  },
};
