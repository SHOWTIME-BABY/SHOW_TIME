import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "./button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

const meta = {
  title: "Primitives/Dialog",
  component: Dialog,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// The shape of "Confirm an act" (Wonder: Venue Desktop Confirm Act).
export const ConfirmAnAct: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Confirm</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm The Gloomies?</DialogTitle>
          <DialogDescription>They join the lineup for Fri 12 Dec. The other applicants stay pending.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Not yet</Button>
          </DialogClose>
          <Button>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  // The dialog renders in a portal on <body>, outside the story's canvas.
  play: async ({ canvas, userEvent, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Confirm" }));
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole("dialog", { name: "Confirm The Gloomies?" });
    // Opening fades in from transparent, so wait until it's visible.
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.keyboard("{Escape}");
    // Closing animates out first (tw-animate-css), so wait for it to leave the page.
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
};
