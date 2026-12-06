import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { SignUp } from "@/components/onboarding/sign-up";
import { RoleChoice } from "@/components/onboarding/role-choice";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { PastGigsSample } from "@/app/dev/fixtures/past-gigs-sample";
import { ArtistOnboarding } from "./artist-onboarding";

const copy = artistOnboardingCopy("en");

const meta = {
  title: "Screens/Artist onboarding",
  component: ArtistOnboarding,
  parameters: { layout: "fullscreen" },
  args: {
    copy,
    lang: "en",
    genres: genreTags.map((g) => ({ value: g.slug, label: g.label_en })),
    equipment: equipmentTags.map((e) => ({ value: e.slug, label: e.label_en })),
    defaults: { name: "The Low End", band: true, city: "Paris" },
    calls: [
      { id: "c1", when: "Tue 15 Sept · 20:00", venue: "Le Grand Ampli", meta: "Rock, Indie · €100", genres: ["rock", "indie"], href: "#" },
      { id: "c2", when: "Sat 19 Sept · 21:00", venue: "La Fabrique Sonore", meta: "Post-punk · €150", genres: ["post-punk"], href: "#" },
      { id: "c3", when: "Fri 25 Sept · 20:30", venue: "Le Truskel", meta: "Jazz · €90", genres: ["jazz"], href: "#" },
    ],
    hrefs: { calls: "#calls", photo: "#photo" },
    onFinish: fn(),
  },
} satisfies Meta<typeof ArtistOnboarding>;

export default meta;
type Story = StoryObj<typeof meta>;

// The whole flow: act, city, genres, music, stage, then the matching Calls.
export const Flow: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("progressbar", { name: "1 of 5" })).toBeVisible();
    // One member to fill in on their own screen: Next waits until it's done.
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Add each member's name and what they play.", { selector: "[role=alert]" })).toBeVisible();
    // The member opens in a sheet over the act (review 2026-12-03 round 3).
    await userEvent.click(canvas.getByRole("button", { name: /^Edit/ }));
    const sheet = within(await screen.findByRole("dialog"));
    await expect(sheet.getByText("Member of The Low End · 1 of 1")).toBeVisible();
    await userEvent.type(sheet.getByLabelText("Name"), "Inès");
    await userEvent.click(sheet.getByRole("button", { name: "Drums" }));
    await userEvent.click(sheet.getByRole("button", { name: "Kick pedal" }));
    await userEvent.click(sheet.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByLabelText("City")).toHaveValue("Paris");
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByRole("button", { name: "Pick at least 1" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Rock" }));
    await userEvent.click(canvas.getByRole("button", { name: "Post-punk" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next · 2 picked" }));
    await userEvent.type(canvas.getByLabelText("Music link"), "open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC");
    await expect(canvas.getByText("Spotify link")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(canvas.getByRole("button", { name: "Main PA speakers (tops)" }));
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }));
    await expect(args.onFinish).toHaveBeenCalledWith(
      expect.objectContaining({ name: "The Low End", city: "Paris", genres: ["rock", "post-punk"], bandNeeds: ["main-pa-speakers"], members: [expect.objectContaining({ name: "Inès", instruments: ["Drums"], needs: ["kick-pedal"] })], music: [{ provider: "spotify", url: "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC" }] }),
    );
    await expect(canvas.getByRole("heading", { name: "You're in, The Low End." })).toBeVisible();
    await expect(canvas.getByText("2 open Calls near Paris are looking for Rock or Post-punk.")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "See the 2 Calls" })).toBeVisible();
  },
};

export const ActNeedsAName: Story = {
  args: { defaults: {} },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Your act needs a name.", { selector: "[role=alert]" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Solo" }));
    // Solo: one member, no "Add a member".
    await expect(canvas.queryByRole("button", { name: "Add a member" })).toBeNull();
  },
};

export const French: Story = { args: { copy: artistOnboardingCopy("fr"), lang: "fr", genres: genreTags.map((g) => ({ value: g.slug, label: g.label_fr })) } };

export const SignUpScreen: Story = {
  render: () => <SignUp copy={copy.signUp} onGoogle={() => {}} onEmail={() => {}} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Email me a sign-in link" }));
    await expect(canvas.getByText("Enter an email like name@example.com.", { selector: "[role=alert]" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Email"), "thelowend.band@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Email me a sign-in link" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("thelowend.band@example.com");
  },
};

export const RoleScreen: Story = {
  render: () => <RoleChoice copy={copy.role} waitlistRole="artist" onContinue={() => {}} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: /I play/ })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: /I book/ }));
    await expect(canvas.getByRole("button", { name: "Continue as a venue" })).toBeVisible();
  },
};

// After Finish (the act is saved): the optional past gigs step, then the matching Calls.
export const PastGigsStep: Story = {
  args: {
    initialStep: 5,
    pastGigs: { copy: pastGigsCopy("en").onboarding, editor: <PastGigsSample copy={pastGigsCopy("en")} lang="en" gigs={[]} today="2026-12-06" bare /> },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Where have you played?" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add a gig" }));
    const sheet = within(await screen.findByRole("dialog", { name: "Add a gig" }));
    await userEvent.type(sheet.getByLabelText("Venue"), "Les Vinyles");
    await userEvent.click(sheet.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(canvas.getByRole("list", { name: "Where you've played" })).toHaveTextContent("Les Vinyles"));
    await expect(canvas.getByRole("button", { name: "Les Vinyles: Add proof" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Skip for now" }));
    await expect(canvas.getByRole("heading", { name: /You're in/ })).toBeVisible();
  },
};
