import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, waitFor } from "storybook/test";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { sampleWaiting } from "@/app/dev/fixtures/waiting";
import { WaitingOnYou } from "./waiting-on-you";

const meta = {
  title: "Showtime/WaitingOnYou",
  component: WaitingOnYou,
  args: { copy: venueAppCopy("en").waiting, items: sampleWaiting("en", "#"), notificationsHref: "#", trigger: "card" },
  decorators: [(Story) => <div className="w-56">{Story()}</div>],
} satisfies Meta<typeof WaitingOnYou>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Card: Story = {};
export const Empty: Story = { args: { items: [] } };

// The compact sidebar's button opens the whole list, grouped.
export const CompactOpensPanel: Story = {
  args: { trigger: "button" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Waiting on you: 5" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Urgent" })).toBeVisible());
    await expect(screen.getByRole("link", { name: "Confirm" })).toBeVisible();
    await expect(screen.getByRole("heading", { name: "Reply" })).toBeVisible();
  },
};

// Phones (Wonder: Venue Mobile Waiting On You): the same button opens the list full screen, Close at the top.
export const PhoneFullScreen: Story = {
  args: { trigger: "phone" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Waiting on you: 5" }));
    const dialog = await screen.findByRole("dialog", { name: /Waiting on you/ });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(screen.getByRole("heading", { name: "Urgent" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};
