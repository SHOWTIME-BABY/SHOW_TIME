import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { notificationsCopy } from "@/i18n/app/notifications";
import { sampleArtistNotifications, sampleVenueNotifications } from "@/app/dev/fixtures/notifications";
import { ArtistNotifications } from "./artist-notifications";
import { VenueNotifications } from "./venue-notifications";

// A fixed "now", so "2h" and the groups are the same on every run.
const now = new Date("2026-09-10T18:00:00Z");

const meta = {
  title: "Screens/Notifications",
  component: ArtistNotifications,
  parameters: { layout: "fullscreen" },
  args: {
    copy: notificationsCopy("en"),
    lang: "en",
    notifications: sampleArtistNotifications("en", now, "#"),
    now: now.toISOString(),
    askPush: true,
    hrefs: { back: "#" },
  },
} satisfies Meta<typeof ArtistNotifications>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Artist: Story = {
  play: async ({ canvas }) => {
    const today = canvas.getByRole("region", { name: "Today" });
    await expect(within(today).getAllByText(/Le Grand Ampli shortlisted you/)[0]).toBeVisible();
    await expect(within(today).getByRole("link", { name: /^Confirm availability/ })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Earlier" })).toHaveTextContent("Point Bascule wants you for Sat 3 Oct");
    // Not now hides the push prompt; Mark all as read clears the dots.
    await userEvent.click(canvas.getByRole("button", { name: "Not now" }));
    await expect(canvas.queryByText("Hear back the moment a venue replies")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Mark all as read" }));
    await expect(canvas.queryByText(/\(unread\)/)).toBeNull();
  },
};

export const ArtistFrench: Story = {
  args: { copy: notificationsCopy("fr"), lang: "fr", notifications: sampleArtistNotifications("fr", now, "#"), askPush: false },
};

export const VenuePanel: Story = {
  render: () => (
    <div className="p-inset-md">
      <VenueNotifications copy={notificationsCopy("en")} lang="en" notifications={sampleVenueNotifications("en", now, "#")} now={now.toISOString()} settingsHref="#" side="bottom" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Notifications: 3 unread" }));
    const body = within(canvasElement.ownerDocument.body);
    const panel = await waitFor(() => body.getByRole("dialog", { name: "Notifications" }));
    await waitFor(() => expect(within(panel).getByRole("link", { name: /Kiko & the Tides applied/ })).toBeVisible());
    await userEvent.click(within(panel).getByRole("radio", { name: "Lineups" }));
    await expect(within(panel).queryByText(/applied/)).toBeNull();
    await expect(within(panel).getByText("Lineup complete")).toBeVisible();
    // Close again: while open, Radix hides the page from screen readers.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
};
