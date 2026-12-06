import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { audienceCopy } from "@/i18n/app/audience";
import { ArtistProfileEditor } from "./artist-profile-editor";

const meta = {
  title: "Screens/Artist profile editor",
  component: ArtistProfileEditor,
  parameters: { layout: "fullscreen" },
  args: {
    copy: artistProfileEditorCopy("en"),
    onboarding: artistOnboardingCopy("en"),
    photoCopy: venueOnboardingCopy("en"),
    audienceCopy: audienceCopy("en"),
    genres: genreTags.map((g) => ({ value: g.slug, label: g.label_en })),
    popularGenres: ["rock", "indie", "punk"],
    genreCopy: venueAppCopy("en").postCall.genres,
    equipment: equipmentTags.map((e) => ({ value: e.slug, label: e.label_en })),
    profile: {
      name: "The Low End",
      city: "Paris",
      bio: "Loud guitars, quiet vocals.",
      photos: [{ id: "p1", src: "/photos/at-the-mic.jpg" }],
      members: [
        { id: "sam", name: "Sam", instruments: ["Vocals", "Guitar"], needs: ["vocal-mic-dynamic"] },
        { id: "jo", name: "Jo", instruments: ["Bass"], needs: ["bass-combo-amp"] },
        { id: "lou", name: "Lou", instruments: ["Drums"], needs: ["kick-drum", "toms"] },
      ],
      genres: ["indie", "post-punk"],
      links: ["https://open.spotify.com/track/x", "https://youtu.be/abcdefghijk"],
      needs: ["main-pa-speakers"],
      pastGigs: ["Supersonic"],
      socials: [],
    },
    hrefs: { profile: "#" },
  },
} satisfies Meta<typeof ArtistProfileEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basics: Story = {
  play: async ({ canvas }) => {
    // Six of seven sections done: Links is missing.
    await expect(canvas.getByText("Profile 86% complete")).toBeVisible();
    await expect(canvas.getByRole("tab", { name: /Lineup ?, complete/ })).toHaveTextContent("3 people");
    await userEvent.type(canvas.getByLabelText("About the act"), " We bring our own amps.");
    await expect(canvas.getByText("Saved automatically · just now")).toBeVisible();
  },
};

export const Lineup: Story = {
  args: { initialSection: "lineup" },
  play: async ({ canvas }) => {
    // Members: a list, each opening in a side sheet (review 2026-12-03 round 3). Drummers tick parts, not the whole kit.
    await userEvent.click(canvas.getByRole("button", { name: /^Edit ?Lou/ }));
    let sheet = within(await screen.findByRole("dialog"));
    await expect(sheet.getByRole("button", { name: "Kick drum" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(sheet.getByRole("button", { name: "Cymbals" }));
    await userEvent.click(sheet.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByRole("button", { name: /^Edit ?Lou/ })).toHaveTextContent(/kick drum, toms, cymbals/);
    await userEvent.click(canvas.getByRole("button", { name: "Add a member" }));
    sheet = within(await screen.findByRole("dialog"));
    await userEvent.click(sheet.getByRole("button", { name: "Done" }));
    await expect(sheet.getByText("Give this member a name.", { selector: "[role=alert]" })).toBeVisible();
  },
};

export const MusicAndVideos: Story = {
  args: { initialSection: "music" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Spotify link")).toBeVisible();
    await expect(canvas.getByText("YouTube link")).toBeVisible();
  },
};

export const LinksCompleteIt: Story = {
  args: { initialSection: "links" },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText("Link"), "https://instagram.com/thelowend");
    await userEvent.click(canvas.getByRole("button", { name: "Add a link" }));
    await expect(canvas.getByText("Profile 100% complete")).toBeVisible();
  },
};

export const PastGigs: Story = {
  play: async ({ canvas }) => {
    // In Basics: type a venue, Enter adds it; × removes one.
    await userEvent.type(canvas.getByRole("textbox", { name: "Where you've played" }), "La Maroquinerie{Enter}");
    const list = canvas.getByRole("list", { name: "Where you've played" });
    await expect(list).toHaveTextContent("La Maroquinerie");
    await userEvent.click(canvas.getByRole("button", { name: "Remove Supersonic" }));
    await expect(list).not.toHaveTextContent("Supersonic");
  },
};

export const SaveFailed: Story = {
  args: { saveState: "failed" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Your last change didn't save.");
  },
};
