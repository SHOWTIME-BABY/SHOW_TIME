import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent } from "storybook/test";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { Button } from "@/components/ui/button";
import { CancelCallDialog } from "./cancel-call-dialog";

const meta = {
  title: "Showtime/CancelCallDialog",
  component: CancelCallDialog,
  args: {
    copy: venueCalendarCopy("en").cancelDialog,
    name: "Indie concert · Tue 15 Dec",
    applicants: 3,
    onConfirm: fn(async () => true),
    trigger: <Button variant="ghost">Cancel this night</Button>,
  },
} satisfies Meta<typeof CancelCallDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// Says who is told, then cancels and closes.
export const WithApplicants: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Cancel this night" }));
    const dialog = await screen.findByRole("dialog", { name: "Cancel Indie concert · Tue 15 Dec?" });
    await expect(dialog).toHaveTextContent("3 acts who applied are told.");
    await userEvent.click(screen.getByRole("button", { name: "Cancel the night" }));
    await expect(args.onConfirm).toHaveBeenCalled();
  },
};

export const NoApplicants: Story = { args: { applicants: 0 } };

// Saving failed: the dialog stays open and says so.
export const Failed: Story = {
  args: { onConfirm: fn(async () => false) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Cancel this night" }));
    await userEvent.click(await screen.findByRole("button", { name: "Cancel the night" }));
    await expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't cancel");
  },
};

export const French: Story = {
  args: { copy: venueCalendarCopy("fr").cancelDialog, name: "Concert indé · mar. 15 déc.", trigger: <Button variant="ghost">Annuler cette Date</Button> },
};
