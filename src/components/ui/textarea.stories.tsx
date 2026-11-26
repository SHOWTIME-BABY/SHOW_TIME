import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Label } from "./label";
import { Textarea } from "./textarea";

const meta = {
  title: "Primitives/Textarea",
  component: Textarea,
  args: { placeholder: "Tell the venue about your band" },
  render: (args) => (
    <div className="flex max-w-90 flex-col gap-2">
      <Label htmlFor="note">Note to the venue</Label>
      <Textarea id="note" {...args} />
    </div>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "We're a four-piece post-punk band from Montreuil. We bring our own backline except the drum kit." } };
