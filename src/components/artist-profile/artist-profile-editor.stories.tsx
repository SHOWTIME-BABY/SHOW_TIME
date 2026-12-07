import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { profileSaveCopy } from "@/i18n/app/profile-save";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { audienceCopy } from "@/i18n/app/audience";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { PastGigsSample } from "@/app/dev/fixtures/past-gigs-sample";
import { ArtistProfileEditor } from "./artist-profile-editor";

const towns = async () => [{ name: "Paris", area: "Île-de-France", lat: 48.86, lng: 2.35 }];
const pastGigs = (
  <PastGigsSample
    copy={pastGigsCopy("en")}
    lang="en"
    today="2026-12-06"
    searchTowns={towns}
    gigs={[{ id: "g1", venueName: "Supersonic", town: "Paris", playedOn: "2025-05-02", status: "waiting_for_proof" }]}
  />
);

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
      socials: [],
    },
    hrefs: { profile: "#" },
    pastGigs,
    pastGigCount: 1,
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
    await expect(canvas.getByRole("status")).toHaveTextContent("Unsaved changes");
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
    // In Basics: a gig without proof shows "Add proof"; Add a gig opens the sheet.
    const list = canvas.getByRole("list", { name: "Where you've played" });
    await expect(list).toHaveTextContent("Supersonic");
    await expect(within(list).getByRole("button", { name: "Supersonic: Add proof" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add a gig" }));
    const sheet = await screen.findByRole("dialog", { name: "Add a gig" });
    await userEvent.click(within(sheet).getByRole("button", { name: "Save" }));
    await expect(within(sheet).getByText("Enter the venue's name.")).toBeVisible();
    await userEvent.type(within(sheet).getByLabelText("Venue"), "La Maroquinerie");
    await userEvent.type(within(sheet).getByLabelText("A link to the post or event page"), "https://www.instagram.com/p/abc");
    await userEvent.click(within(sheet).getByRole("button", { name: "Save" }));
    // A proof needs the town and the date, to match them against it.
    await expect(within(sheet).getByText(/Add the town and the date first/)).toBeVisible();
    const date = within(sheet).getByLabelText("Date");
    await userEvent.type(date, "2025-03-14");
    await userEvent.type(within(sheet).getByRole("combobox", { name: "Town" }), "Paris");
    await userEvent.click(await screen.findByRole("option", { name: /Paris/ }));
    await userEvent.click(within(sheet).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(list).toHaveTextContent("La Maroquinerie"));
    await expect(list).toHaveTextContent("Being checked");
  },
};

// Saving failed: the header says so and the change stays, to try again.
export const SaveFailed: Story = {
  args: { onSave: fn(async () => Promise.reject(new Error("offline"))) },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText("About the act"), " Very loud.");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Your changes didn't save."));
    await expect(canvas.getByRole("button", { name: "Save" })).toBeEnabled();
  },
};

// Save per section (decision 7 Dec 2026): Cancel puts the section back as last saved.
export const SaveBySection: Story = {
  args: { onSave: fn(async () => {}) },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText("About the act"), " Very loud.");
    await expect(canvas.getByText("Unsaved changes")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByLabelText("About the act")).toHaveValue("Loud guitars, quiet vocals.");
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled();
  },
};

// One save bar (option B of the round, not chosen): changes in two sections, then View profile asks about both.
export const SaveBarLeaving: Story = {
  args: { saveMode: "bar", saveCopy: profileSaveCopy("en"), onSave: fn(async () => {}) },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText("About the act"), " Very loud.");
    await userEvent.click(canvas.getByRole("tab", { name: /Links/ }));
    await userEvent.type(canvas.getByLabelText("Link"), "https://www.instagram.com/thelowend");
    await userEvent.click(canvas.getByRole("button", { name: "Add a link" }));
    await userEvent.click(canvas.getByRole("link", { name: "View profile" }));
    const dialog = await screen.findByRole("dialog", { name: "Save your changes?" });
    await expect(dialog).toHaveTextContent("“Basics” and “Links”");
    await userEvent.click(within(dialog).getByRole("button", { name: "Don't save" }));
  },
};

// L'essentiel without a bio: unticked, and its summary says what to add (Mía, 7 Dec 2026).
export const MissingBio: Story = {
  args: { profile: { ...meta.args.profile, bio: "" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tab", { name: /^Basics/ })).toHaveTextContent("The Low End · Paris · add a bio");
    await expect(canvas.getByRole("tab", { name: /^Basics/ })).not.toHaveTextContent("complete");
  },
};

// Past gigs are optional: never in the percentage, and ticked once everything else is done.
export const PastGigsOptional: Story = {
  args: { pastGigsIn: "section", pastGigCount: 0, profile: { ...meta.args.profile, socials: [{ platform: "Instagram", url: "https://instagram.com/thelowend" }] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Profile 100% complete")).toBeVisible();
    await expect(canvas.getByRole("tab", { name: /Past gigs ?, complete/ })).toBeVisible();
  },
};
