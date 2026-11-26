import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "./input";
import { Label } from "./label";

const meta = {
  title: "Primitives/Input",
  component: Input,
  args: { placeholder: "Le Grand Ampli" },
  render: (args) => (
    <div className="flex max-w-90 flex-col gap-2">
      <Label htmlFor="venue-name">Venue name</Label>
      <Input id="venue-name" {...args} />
    </div>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "Le Grand Ampli" } };
export const Invalid: Story = { args: { "aria-invalid": true, defaultValue: "" } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "Paris" } };
