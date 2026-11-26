import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover";

const meta = {
  title: "Primitives/Popover",
  component: Popover,
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">What&apos;s a door split?</Button>
      </PopoverTrigger>
      <PopoverContent aria-labelledby="door-split-title">
        <PopoverHeader>
          <PopoverTitle id="door-split-title">Door split</PopoverTitle>
          <PopoverDescription>The acts share part of the ticket money, agreed with the venue before the night.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Explainer: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "What's a door split?" }));
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() => expect(body.getByRole("dialog", { name: "Door split" })).toBeVisible());
  },
};
