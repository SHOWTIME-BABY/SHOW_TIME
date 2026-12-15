import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { sampleVenueCalls } from "@/app/dev/fixtures/venue-calls";
import { VenueCalendar } from "./venue-calendar";

const meta = {
  title: "Screens/Venue calendar",
  component: VenueCalendar,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueCalendarCopy("en"),
    lang: "en",
    calls: sampleVenueCalls("en", "#"),
    today: "2026-09-10",
    hrefs: { postCall: "#post", applicants: "#applicants", message: "#message" },
  },
} satisfies Meta<typeof VenueCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Month: Story = {
  play: async ({ canvas }) => {
    // The counters: 9 new applications on 2 Calls, 4 open Calls, 2 acts the venue is waiting on.
    await expect(canvas.getByText("New applications on 2 Calls")).toBeVisible();
    await expect(canvas.getByText("Next: Sat 12 Sep, 0 of 2 acts")).toBeVisible();
    // The first upcoming Call is open beside the month.
    await expect(canvas.getByRole("heading", { name: "Garage concert" })).toBeVisible();
    // Picking a day shows its Call, with its lineup.
    await userEvent.click(canvas.getByRole("button", { name: /Tuesday 15 September, Indie concert/ }));
    const panel = canvas.getByRole("region", { name: "Indie concert" });
    await expect(within(panel).getByText("1 of 3 acts confirmed")).toBeVisible();
    await expect(within(panel).getByText("1 slot still open")).toBeVisible();
    await expect(within(panel).getByRole("link", { name: /4 new applications/ })).toBeVisible();
    // An empty day offers to post a Call.
    await userEvent.click(canvas.getByRole("button", { name: /Thursday 17 September, no Call/ }));
    await expect(canvas.getByRole("link", { name: "Post a Call on this day" })).toBeVisible();
    // Months move with the header.
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByText("October 2026")).toBeVisible();
  },
};

export const List: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "List" }));
    await expect(canvas.getByRole("tab", { name: /Upcoming 5/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("radio", { name: "Lineup complete" }));
    const panel = canvas.getByRole("tabpanel");
    await expect(within(panel).getByText("Folk evening")).toBeVisible();
    await expect(within(panel).queryByText("Garage concert")).toBeNull();
    // Cancelled Calls live only here, not on the month.
    await userEvent.click(canvas.getByRole("tab", { name: /Cancelled 1/ }));
    await expect(within(canvas.getByRole("tabpanel")).getByText("Open mic")).toBeVisible();
  },
};

export const French: Story = {
  args: { copy: venueCalendarCopy("fr"), lang: "fr", calls: sampleVenueCalls("fr", "#") },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /mardi 15 septembre, Concert indé, ouverture 20:00, 1 sur 3 groupes confirmés, 4 nouvelles candidatures/ })).toBeVisible();
  },
};
