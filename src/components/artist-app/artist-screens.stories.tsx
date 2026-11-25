import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { sampleArtist, sampleCalls } from "@/app/dev/fixtures/artist-calls";
import { ArtistAppShell } from "./artist-app-shell";
import { CallFeed } from "./call-feed";
import { CallPage } from "./call-page";

// A fixed "today", so groups and countdowns are the same on every run.
const today = "2026-09-12";
const copy = artistAppCopy("en");
const artist = sampleArtist("en");
const calls = sampleCalls("en", today);
const hrefs = { calls: "#", applications: "#", inbox: "#", profile: "#", notifications: "#" };

const meta = {
  title: "Screens/Artist",
  component: CallFeed,
  parameters: { layout: "fullscreen" },
  args: {
    copy,
    lang: "en",
    calls,
    today,
    cities: ["Paris", "Lyon"],
    city: "Paris",
    genres: artist.genres,
    hrefs: { callBase: "#", notifications: "#" },
  },
  render: (args) => (
    <ArtistAppShell copy={copy.shell} active="calls" actName={artist.actName} hrefs={hrefs} unread={{ inbox: true }}>
      <CallFeed {...args} />
    </ArtistAppShell>
  ),
} satisfies Meta<typeof CallFeed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Feed: Story = {};
export const FeedFrench: Story = { args: { copy: artistAppCopy("fr"), lang: "fr", calls: sampleCalls("fr", today), genres: sampleArtist("fr").genres } };

// Following keeps only followed venues; Clear brings everything back.
export const FeedFilters: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Following" }));
    await expect(canvas.queryByText("Le Hasard Ludique")).toBeNull();
    await expect(canvas.getByText("Supersonic")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await expect(canvas.getByText("Le Hasard Ludique")).toBeVisible();
  },
};

// View calendar: the same Calls by date; picking a bright day lists its Calls (decision 17 Nov 2026).
export const FeedCalendar: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "View calendar" }));
    await expect(canvas.getByRole("heading", { name: /Tuesday 15 September/ })).toBeVisible();
    await expect(canvas.getByText("Supersonic")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /17 September/ }));
    await expect(canvas.getByRole("heading", { name: /Thursday 17 September/ })).toBeVisible();
    await expect(canvas.getByText("Le Hasard Ludique")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View feed" }));
    await expect(canvas.getByRole("heading", { name: "This week" })).toBeVisible();
  },
};

const supersonic = calls.find((c) => c.id === "supersonic-indie")!;

export const CallPageStory: Story = {
  name: "Call page",
  render: () => (
    <ArtistAppShell copy={copy.shell} active="calls" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <CallPage copy={copy} lang="en" call={supersonic} artist={artist} today={today} backHref="#" />
    </ArtistAppShell>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("The venue has 4 of your 5 backline needs")).toBeVisible();
    await expect(canvas.getByText("2 days left")).toBeVisible();
  },
};

// Part of the band: nobody picked yet is refused; picking two sends a partial lineup.
const onApply = fn();
export const ApplyPartOfTheBand: Story = {
  render: () => <CallPage copy={copy} lang="en" call={supersonic} artist={artist} today={today} backHref="#" onApply={onApply} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Apply now" }));
    await waitFor(() => expect(screen.getByRole("radio", { name: /Part of the band/ })).toBeVisible());
    await userEvent.click(screen.getByRole("radio", { name: /Part of the band/ }));
    await userEvent.click(screen.getByRole("button", { name: "Send application" }));
    await expect(screen.getByRole("alert")).toHaveTextContent("Pick at least one person.");
    await userEvent.click(screen.getByRole("button", { name: "Vocals + guitar: one more" }));
    await userEvent.click(screen.getByRole("button", { name: "Drums: one more" }));
    await userEvent.type(screen.getByLabelText("Message to the venue"), "Duo set, 40 min.");
    await userEvent.click(screen.getByRole("button", { name: "Send application" }));
    await expect(onApply).toHaveBeenCalledWith({
      availability_id: "supersonic-indie",
      performing_as: "partial",
      lineup: [
        { instrument: "Vocals + guitar", count: 1 },
        { instrument: "Drums", count: 1 },
      ],
      note: "Duo set, 40 min.",
    });
    await waitFor(() => expect(canvas.getByText("Withdraw application")).toBeVisible());
  },
};
