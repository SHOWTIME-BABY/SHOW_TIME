import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";
import { Kbd } from "./kbd";

const meta = {
  title: "Primitives/Kbd",
  component: Kbd,
  args: { children: "S" },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InButtons: Story = {
  render: () => (
    <div className="flex gap-sm">
      <Button variant="outline" size="lg">
        Not selected <Kbd>X</Kbd>
      </Button>
      <Button size="lg">
        Shortlist <Kbd>S</Kbd>
      </Button>
    </div>
  ),
};
