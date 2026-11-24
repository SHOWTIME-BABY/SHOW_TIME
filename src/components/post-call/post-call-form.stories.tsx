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
    venue: { name: "Supersonic", coverSrc: "/photos/bass-in-the-haze.jpg" },
    backline: "Drum kit, 4 mics, PA 2 kW, guitar amp. No bass amp.",
    editBacklineHref: "#",
    closeHref: "#",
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
    ]);
  },
};

// Two weeks before a night that's only a few days away is already past: the form says so and won't publish.
export const DeadlineAlreadyPassed: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Monday, 5 October/ }));
    await expect(await canvas.findByText(/that deadline has already passed/)).toBeVisible();
    await userEvent.type(canvas.getByLabelText("€ per act"), "80");
    await userEvent.click(canvas.getByRole("button", { name: "Publish 1 Call" }));
    await expect(args.onPublish).not.toHaveBeenCalled();
  },
};
