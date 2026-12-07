import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { PostCallForm } from "./post-call-form";

// A fixed "today", so the calendar and deadlines are the same on every run.
const today = "2026-10-01";

const meta = {
  title: "Screens/Post a Call",
  component: PostCallForm,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueAppCopy("en").postCall,
    lang: "en",
    today,
    genres: genreTags.map((g) => ({ value: g.slug, label: g.label_en })),
    popularGenres: ["folk", "electronic", "jazz", "hip-hop", "metal"],
    existingCallDates: ["2026-10-03"],
    venue: { name: "La Dame de Canton", coverSrc: "/photos/bass-in-the-haze.jpg" },
    backline: "Drum kit, 4 mics, PA 2 kW, guitar amp. No bass amp.",
    editBacklineHref: "#",
    closeHref: "#",
    contacts: [{ id: "tom", name: "Tom", role: "Sound engineer", phone: "+33 6 12 34 56 78" }],
    loadInNotes: "Side door on rue Lacuée, ring the bell",
    onPublish: fn(),
  },
} satisfies Meta<typeof PostCallForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const French: Story = { args: { copy: venueAppCopy("fr").postCall, lang: "fr" } };

// Two dates, three acts, a fee: two Calls, each closing two weeks before its night.
export const PublishTwoCalls: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Saturday, 24 October/ }));
    await userEvent.click(canvas.getByRole("button", { name: /Sunday, 25 October/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Acts wanted: one more" }));
    await userEvent.click(canvas.getByRole("button", { name: "Acts wanted: one more" }));
    await userEvent.type(canvas.getByLabelText("€ per act"), "100");
    await expect(canvas.getByText("Looking for 3 acts", { selector: "p" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Publish 2 Calls" }));
    await expect(args.onPublish).toHaveBeenCalledWith([
      expect.objectContaining({ date: "2026-10-24", desired_artist_count: 3, pay_amount: 100, pay_type: "fixed_rate" }),
      expect.objectContaining({ date: "2026-10-25", desired_artist_count: 3 }),
    ], { load_in_notes: "Side door on rue Lacuée, ring the bell" });
  },
};

// A night only four days away: "1 week before" and "2 weeks before" can't be picked, the form moves to
// No deadline and says why, and the Call publishes. Picking the later night alone brings 2 weeks back.
export const DeadlineTooClose: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Monday, 5 October/ }));
    await expect(canvas.getByRole("radio", { name: "2 weeks before" })).toBeDisabled();
    await expect(canvas.getByRole("radio", { name: "1 week before" })).toBeDisabled();
    await expect(canvas.getByRole("radio", { name: "No deadline" })).toBeChecked();
    await expect(canvas.getByText(/Too close to Mon 5 Oct/)).toBeVisible();
    await userEvent.type(canvas.getByLabelText("€ per act"), "80");
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(args.onPublish).toHaveBeenCalledWith([expect.objectContaining({ date: "2026-10-05", applications_close_at: null })], expect.anything());
  },
};

// "Pick a date" only offers days from today to the eve of the first night.
export const PickADateLimits: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Monday, 5 October/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Pick a date" }));
    const input = canvas.getByLabelText("Close applications on");
    await expect(input).toHaveAttribute("min", "2026-10-01");
    await expect(input).toHaveAttribute("max", "2026-10-04");
  },
};

// From an empty day on the Calendar: the day is already picked, and the calendar opens on its month.
export const FromTheCalendar: Story = {
  args: { initialDates: ["2026-11-14"] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /Saturday, 14 November.*selected/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Publish 1 Call" })).toBeEnabled();
  },
};

// When acts get paid, and who they call on the night: a saved contact by default, or a new one
// that must have a name and a phone number once started (empty, it's none).
export const OnTheNight: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Saturday, 24 October/ }));
    await userEvent.type(canvas.getByLabelText("€ per act"), "120");
    await userEvent.click(canvas.getByRole("radio", { name: "On the night" }));
    await expect(canvas.getByRole("radio", { name: "Tom · Sound engineer" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Someone else" }));
    // Left empty, it's no contact yet; once started, it needs a name and a phone number.
    await userEvent.type(canvas.getByLabelText("Phone"), "06 98 76 54 32");
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(canvas.getByText("Enter the contact's name.", { selector: "[role=alert]" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Name"), "Inès");
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(args.onPublish).toHaveBeenCalledWith(
      [expect.objectContaining({ pay_timing: "on_the_night", night_contact: { name: "Inès", role: null, phone: "06 98 76 54 32" } })],
      { load_in_notes: "Side door on rue Lacuée, ring the bell" },
    );
  },
};

// Editing a saved Call (sprint 3): the form starts from it, one night, Save changes. Picking
// another day moves the night instead of adding one.
const savedCall = {
  date: "2026-10-24",
  title: "Indie night",
  loadIn: "18:00",
  doors: "20:00",
  setLength: "45",
  closesOn: "2026-10-10",
  acts: 2,
  genres: ["indie", "rock"],
  minAudience: "" as const,
  about: "",
  payType: "fixed_rate" as const,
  amount: "100",
  split: "70",
  payTiming: "on_the_night" as const,
  perks: "2 drink tickets",
  contact: "tom",
};

export const Editing: Story = {
  args: { initial: savedCall, existingCallDates: ["2026-10-03"] },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { name: "Edit the Call" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Sunday, 25 October/ }));
    await expect(canvas.queryByRole("button", { name: "Remove Sat 24 Oct" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(args.onPublish).toHaveBeenCalledWith(
      [expect.objectContaining({ date: "2026-10-25", title: "Indie night", pay_amount: 100, desired_artist_count: 2, genres: ["indie", "rock"] })],
      { load_in_notes: "Side door on rue Lacuée, ring the bell" },
    );
  },
};

// Saving: the button waits; a refused save says why under it.
export const Saving: Story = { args: { initial: savedCall, saving: true } };
export const SaveRefused: Story = { args: { initial: savedCall, saveError: "You already have a Call on Sat 24 Oct. Pick another day." } };

// No saved contact (review round 2026-12-06-3, option B), an empty state and « Add a contact »;
// « Cancel » goes back to no contact, and the night publishes without one.
export const NoContactYet: Story = {
  args: { contacts: [] },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Saturday, 24 October/ }));
    await userEvent.type(canvas.getByLabelText("€ per act"), "120");
    await expect(canvas.getByText(/No one yet\. Add the person acts call/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add a contact" }));
    await expect(canvas.getByLabelText("Name")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(canvas.queryByLabelText("Name")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(args.onPublish).toHaveBeenCalledWith([expect.objectContaining({ night_contact: null })], expect.anything());
  },
};

// « Save contact » checks the fields, saves the contact right away and picks it as a chip.
export const SaveAContact: Story = {
  args: { contacts: [], onSaveContact: fn(async (c: { name: string; role: string | null; phone: string }) => ({ id: "ines", name: c.name, role: c.role ?? undefined, phone: c.phone })) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add a contact" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save contact" }));
    await expect(canvas.getByText("Enter the contact's name.", { selector: "[role=alert]" })).toBeVisible();
    await expect(args.onSaveContact).not.toHaveBeenCalled();
    await userEvent.type(canvas.getByLabelText("Name"), "Inès");
    await userEvent.selectOptions(canvas.getByLabelText("Role (optional)"), "Sound engineer");
    await userEvent.type(canvas.getByLabelText("Phone"), "06 98 76 54 32");
    await userEvent.click(canvas.getByRole("button", { name: "Save contact" }));
    await expect(args.onSaveContact).toHaveBeenCalledWith({ name: "Inès", role: "Sound engineer", phone: "06 98 76 54 32" });
    await expect(await canvas.findByRole("radio", { name: "Inès · Sound engineer" })).toBeChecked();
    await expect(canvas.queryByLabelText("Name")).toBeNull();
  },
};

// The save was refused: the fields stay, with a message.
export const SaveContactFailed: Story = {
  args: { contacts: [], onSaveContact: fn(async () => null) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add a contact" }));
    await userEvent.type(canvas.getByLabelText("Name"), "Inès");
    await userEvent.type(canvas.getByLabelText("Phone"), "06 98 76 54 32");
    await userEvent.click(canvas.getByRole("button", { name: "Save contact" }));
    await expect(await canvas.findByText(/Couldn't save the contact/)).toBeVisible();
    await expect(canvas.getByLabelText("Name")).toHaveValue("Inès");
  },
};
