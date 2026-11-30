import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { venuePageCopy } from "@/i18n/app/venue-page";
import { sampleArtist } from "@/app/dev/fixtures/artist-calls";
import { sampleVenuePage } from "@/app/dev/fixtures/venue-page";
import { VenuePage } from "./venue-page";

// A fixed "today", so the sample Calls are always open.
const today = "2026-09-10";

const meta = {
  title: "Screens/Artist venue page",
  component: VenuePage,
  parameters: { layout: "fullscreen" },
  args: { copy: venuePageCopy("en"), lang: "en", venue: sampleVenuePage("en", today), needs: sampleArtist("en").backline, hrefs: { back: "#", callBase: "#call" }, onFollow: fn() },
} satisfies Meta<typeof VenuePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("heading", { name: "La Dame de Canton" })).toBeVisible();
    // The act needs 5 things; the venue lists 4 of them.
    await expect(canvas.getByText("Has 4 of your 5 backline needs. Missing: bass combo amp.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Follow" }));
    await expect(args.onFollow).toHaveBeenCalledWith(true);
    await expect(canvas.getByRole("button", { name: "Following" })).toHaveAttribute("aria-pressed", "true");
    // Five gear groups first, then "All N items".
    await userEvent.click(canvas.getByRole("button", { name: /All \d+ items/ }));
    await expect(canvas.getByText("Wash and spot lights")).toBeVisible();
    await expect(within(canvas.getByRole("region", { name: "Recently on stage" })).getByText("Velours")).toBeVisible();
  },
};

export const NoOpenCalls: Story = {
  args: { venue: { ...sampleVenuePage("en", today), calls: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/No open Calls right now/)).toBeVisible();
  },
};

export const French: Story = { args: { copy: venuePageCopy("fr"), lang: "fr", venue: sampleVenuePage("fr", today), needs: sampleArtist("fr").backline } };
