import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Label } from "./label";
import { Switch } from "./switch";

const meta = {
  title: "Primitives/Switch",
  component: Switch,
  render: (args) => (
    <div className="flex items-center gap-3">
      <Switch id="digest" {...args} />
      <Label htmlFor="digest">Email me what I missed</Label>
    </div>
  ),
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch", { name: "Email me what I missed" });
    await expect(sw).not.toBeChecked();
    await userEvent.click(sw);
    await expect(sw).toBeChecked();
  },
};
export const On: Story = { args: { defaultChecked: true } };
// Always on: a kind that can't be turned off ("An act dropped out").
export const AlwaysOn: Story = { args: { checked: true, disabled: true } };
