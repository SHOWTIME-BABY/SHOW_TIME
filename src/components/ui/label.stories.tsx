import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Input } from "./input";
import { Label } from "./label";

const meta = {
  title: "Primitives/Label",
  component: Label,
  args: { children: "Capacity", htmlFor: "capacity" },
  render: (args) => (
    <div className="flex max-w-60 flex-col gap-2">
      <Label {...args} />
      <Input id="capacity" inputMode="numeric" defaultValue="250" />
    </div>
  ),
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithInput: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Capacity" })).toHaveValue("250");
  },
};
