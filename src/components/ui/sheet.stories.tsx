import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "./button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

const meta = {
  title: "Primitives/Sheet",
  component: Sheet,
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Apply</Button>
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Apply to Le Grand Ampli</SheetTitle>
          <SheetDescription>Fri 4 Dec · Doors 20:00</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button>Send application</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

// The shape of the Apply sheet: from the bottom on phones.
export const FromTheBottom: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() => expect(body.getByRole("dialog", { name: "Apply to Le Grand Ampli" })).toBeVisible());
  },
};
