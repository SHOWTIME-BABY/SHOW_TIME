import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venueProfileCopy } from "@/i18n/app/venue-profile";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { gearModels } from "@/app/dev/fixtures/gear-models";
import { sampleVenueProfile } from "@/app/dev/fixtures/venue-profile";
import { VenueProfileEditor } from "./venue-profile-editor";

const onboarding = venueOnboardingCopy("en");

const meta = {
  title: "Screens/Venue profile",
  component: VenueProfileEditor,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueProfileCopy("en"),
    onboarding,
    lang: "en",
    groups: groupEquipment(equipmentTags, onboarding, "en"),
    models: groupModels(gearModels),
    profile: sampleVenueProfile("en"),
    demand: { item: "bass-combo-amp", count: 12 },
  },
} satisfies Meta<typeof VenueProfileEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basics: Story = {
  play: async ({ canvas }) => {
    // Five of six sections done: Links is missing, and the card says so.
    await expect(canvas.getByText("Profile 83% complete")).toBeVisible();
    await expect(canvas.getByText("Add a link so artists can hear what plays here.")).toBeVisible();
    await expect(canvas.getByRole("tab", { name: /Photos ?, complete/ })).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Venue name"), " II");
    await expect(canvas.getByText("Saved automatically · just now")).toBeVisible();
  },
};

export const EquipmentHint: Story = {
  args: { initialSection: "equipment" },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Tick Bass combo amp" }));
    await expect(canvas.getByRole("checkbox", { name: "Bass combo amp" })).toBeChecked();
    await expect(canvas.queryByRole("button", { name: "Tick Bass combo amp" })).toBeNull();
  },
};

export const OnTheNightAndLinks: Story = {
  args: { initialSection: "night" },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add a contact" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save contact" }));
    await expect(canvas.getByText("Enter the contact's name.", { selector: "[role=alert]" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Name"), "Inès");
    await userEvent.type(canvas.getByLabelText("Phone"), "06 98 76 54 32");
    await userEvent.click(canvas.getByRole("button", { name: "Save contact" }));
    await expect(canvas.getByRole("list", { name: "Who acts can call" })).toHaveTextContent("Inès");
    // Adding a link completes the profile.
    await userEvent.click(canvas.getByRole("tab", { name: /Links/ }));
    await userEvent.type(canvas.getByLabelText("Link"), "https://www.instagram.com/ladamedecanton");
    await userEvent.click(canvas.getByRole("button", { name: "Add a link" }));
    await expect(within(canvas.getByRole("list", { name: "Links" })).getByText("instagram.com")).toBeVisible();
    await expect(canvas.getByText("Profile 100% complete")).toBeVisible();
  },
};

export const SeeItAsAnArtist: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "See it as an artist" }));
    await expect(canvas.getByText("This is how artists see your venue.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Back to editing" })).toBeVisible();
  },
};
