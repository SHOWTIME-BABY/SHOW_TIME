import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { applicantsCopy } from "@/i18n/app/applicants";
import { sampleApplications, sampleCall } from "@/app/dev/fixtures/applicants";
import { ReviewApplicants } from "./review-applicants";

// A fixed "now", so "2 h" and "2 days ago" are the same on every run.
const now = new Date("2026-09-01T12:00:00Z");

const meta = {
  title: "Screens/Review applicants",
  component: ReviewApplicants,
  parameters: { layout: "fullscreen" },
  args: {
    copy: applicantsCopy("en"),
    lang: "en",
    call: sampleCall("en"),
    applications: sampleApplications("en", now),
    now: now.toISOString(),
    hrefs: { overview: "#", messages: "#", edit: "#" },
    unreadMessages: 2,
    onDecision: fn(),
  },
} satisfies Meta<typeof ReviewApplicants>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {};
export const French: Story = { args: { copy: applicantsCopy("fr"), lang: "fr", call: sampleCall("fr"), applications: sampleApplications("fr", now) } };

// Shortlist with the button, the next applicant opens, Undo puts it back.
export const ShortlistThenUndo: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /The Low End/ }));
    await expect(canvas.getByRole("heading", { name: "The Low End" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Shortlist/ }));
    await expect(args.onDecision).toHaveBeenCalledWith("shortlist", expect.objectContaining({ id: "low-end", status: "retained" }));
    await expect(canvas.getByRole("heading", { name: "Mira Sol" })).toBeVisible();
    await expect(canvas.getByText("The Low End moved to Shortlisted")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await expect(canvas.getByRole("heading", { name: "The Low End" })).toBeVisible();
    await expect(within(canvas.getByRole("tab", { name: /Pending/ })).getByText("4")).toBeVisible();
  },
};

// J moves on, X sets Not selected; typing in search doesn't trigger shortcuts.
export const KeyboardShortcuts: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search applicants" }), "x");
    await expect(args.onDecision).not.toHaveBeenCalled();
    await userEvent.clear(canvas.getByRole("searchbox", { name: "Search applicants" }));
    await userEvent.click(canvas.getByRole("heading", { name: "Kiko & the Tides" }));
    await userEvent.keyboard("j");
    await expect(canvas.getByRole("heading", { name: "Rue Oberkampf" })).toBeVisible();
    await userEvent.keyboard("x");
    await expect(args.onDecision).toHaveBeenCalledWith("not_selected", expect.objectContaining({ id: "rue", status: "declined" }));
  },
};

// Paper Lanterns was offered the slot and hasn't answered: no Confirm button, a waiting note.
export const ShortlistedWaitingForArtist: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Shortlisted/ }));
    await userEvent.click(canvas.getByRole("button", { name: /Paper Lanterns/ }));
    await expect(canvas.getByText(/Waiting for Paper Lanterns to say yes/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /^Confirm/ })).toBeNull();
  },
};

// C opens the confirm dialog; confirming an act who already said yes fills a slot.
export const ConfirmFromShortlist: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Shortlisted/ }));
    await expect(canvas.getByRole("heading", { name: "Night Tram" })).toBeVisible();
    await userEvent.keyboard("c");
    await userEvent.click(await screen.findByRole("button", { name: "Confirm Night Tram" }));
    await expect(canvas.getByText("2 of 3 acts confirmed")).toBeVisible();
    // Night Tram had already said yes, so this puts them on the bill: it's held a few seconds with
    // Undo before it's sent, so they're never told by mistake (decision 14 Dec 2026).
    await expect(args.onDecision).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeVisible();
    // Closing the tab now would lose it, so the browser asks first.
    const leaving = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    await expect(leaving()).toBe(true);
    await waitFor(() => expect(args.onDecision).toHaveBeenCalledWith("confirm", expect.objectContaining({ id: "night-tram", status: "accepted" })), { timeout: 7000 });
    await expect(leaving()).toBe(false);
  },
};

// Undo during the hold: nothing was sent, so nothing needs taking back.
export const ConfirmThenUndo: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Shortlisted/ }));
    await userEvent.keyboard("c");
    await userEvent.click(await screen.findByRole("button", { name: "Confirm Night Tram" }));
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await expect(canvas.getByRole("heading", { name: "Night Tram" })).toBeVisible();
    await expect(args.onDecision).not.toHaveBeenCalled();
  },
};
