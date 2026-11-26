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
// that must have a name and a phone number.
export const OnTheNight: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Saturday, 24 October/ }));
    await userEvent.type(canvas.getByLabelText("€ per act"), "120");
    await userEvent.click(canvas.getByRole("radio", { name: "On the night" }));
    await expect(canvas.getByRole("radio", { name: "Tom · Sound engineer" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Someone else" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(canvas.getByText("Enter the contact's name.", { selector: "[role=alert]" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Name"), "Inès");
    await userEvent.type(canvas.getByLabelText("Phone"), "06 98 76 54 32");
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(args.onPublish).toHaveBeenCalledWith(
      [expect.objectContaining({ pay_timing: "on_the_night", night_contact: { name: "Inès", role: null, phone: "06 98 76 54 32" } })],
      { load_in_notes: "Side door on rue Lacuée, ring the bell" },
    );
  },
};
