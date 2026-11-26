import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const meta = {
  title: "Primitives/ToggleGroup",
  component: ToggleGroup,
  args: { type: "single" },
  render: () => (
    <ToggleGroup type="single" defaultValue="full" variant="outline" aria-label="Performing as">
      <ToggleGroupItem value="full">Full band</ToggleGroupItem>
      <ToggleGroupItem value="duo">Duo</ToggleGroupItem>
      <ToggleGroupItem value="solo">Solo</ToggleGroupItem>
    </ToggleGroup>
  ),
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneChoice: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Solo" }));
    await expect(canvas.getByRole("radio", { name: "Solo" })).toBeChecked();
  },
};
