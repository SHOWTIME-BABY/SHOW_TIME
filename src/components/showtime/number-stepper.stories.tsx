import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { NumberStepper } from "./number-stepper";

function Demo({ initial, min, max }: { initial: number; min: number; max: number }) {
  const [value, setValue] = useState(initial);
  return <NumberStepper value={value} onChange={setValue} min={min} max={max} label="Acts wanted" fewerLabel="one fewer" moreLabel="one more" />;
}

const meta = {
  title: "Showtime/NumberStepper",
  component: NumberStepper,
  args: { value: 3, onChange: () => {}, min: 1, max: 20, label: "Acts wanted", fewerLabel: "one fewer", moreLabel: "one more" },
} satisfies Meta<typeof NumberStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Demo initial={3} min={1} max={20} /> };

// At the minimum, − is disabled; + still works.
export const AtMinimum: Story = {
  render: () => <Demo initial={1} min={1} max={20} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "Acts wanted: one fewer" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Acts wanted: one more" }));
    await expect(canvas.getByText("2")).toBeVisible();
  },
};
