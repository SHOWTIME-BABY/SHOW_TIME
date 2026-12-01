import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { settingsCopy } from "@/i18n/app/settings";
import { sampleArtistAffected, sampleArtistPrefs, sampleFollowedVenues, sampleVenueAffected, sampleVenuePrefs } from "@/app/dev/fixtures/settings";
import { VenueSettings } from "./venue-settings";
import { ArtistNotificationSettings, ArtistSettings, FollowedVenues } from "./artist-settings";

const meta = {
  title: "Screens/Settings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: "mobile1", isRotated: false } };

// Wonder: Venue Desktop Settings. Turning a kind off updates the count in the section list.
export const Venue: Story = {
  render: () => <VenueSettings copy={settingsCopy("en")} venueName="La Dame de Canton" prefs={sampleVenuePrefs("en")} affected={sampleVenueAffected("en")} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Settings sections" })).toHaveTextContent("7 of 8 on · daily email");
    await userEvent.click(canvas.getByRole("switch", { name: "Group chats" }));
    await expect(canvas.getByRole("navigation", { name: "Settings sections" })).toHaveTextContent("6 of 8 on · daily email");
    await expect(canvas.getByRole("switch", { name: "An act dropped out" })).toBeDisabled();
    await expect(canvas.queryByText(/Contacts for the night/)).toBeNull();
  },
};

export const VenueFrench: Story = {
  render: () => <VenueSettings copy={settingsCopy("fr")} venueName="La Dame de Canton" prefs={sampleVenuePrefs("fr")} affected={sampleVenueAffected("fr")} />,
};

// Wonder: Artist Settings.
export const Artist: Story = {
  globals: phone,
  render: () => (
    <ArtistSettings
      copy={settingsCopy("en")}
      actName="The Low End"
      prefs={sampleArtistPrefs("en")}
      followingCount={4}
      affected={sampleArtistAffected("en")}
      hrefs={{ back: "#profile", notifications: "#notifications", following: "#following" }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Notifications/ })).toHaveTextContent("7 of 9 on · daily email");
    await expect(canvas.getByRole("link", { name: "Back" })).toHaveAttribute("href", "#profile");
  },
};

// Wonder: Artist Settings Notifications.
export const ArtistNotifications: Story = {
  globals: phone,
  render: () => <ArtistNotificationSettings copy={settingsCopy("en")} prefs={sampleArtistPrefs("en")} backHref="#settings" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "Not selected" })).not.toBeChecked();
    await expect(canvas.getByRole("switch", { name: "You're on the lineup" })).toBeDisabled();
  },
};

export const ArtistFollowing: Story = {
  globals: phone,
  render: () => <FollowedVenues copy={settingsCopy("en")} venues={sampleFollowedVenues("en", "")} backHref="#settings" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Unfollow Le Truskel" }));
    await expect(canvas.getByRole("button", { name: "Follow Le Truskel again" })).toBeVisible();
  },
};

export const ArtistFollowingNone: Story = {
  globals: phone,
  render: () => <FollowedVenues copy={settingsCopy("en")} venues={[]} backHref="#settings" />,
};
