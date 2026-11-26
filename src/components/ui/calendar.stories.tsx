import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { enGB } from "date-fns/locale";
import { Calendar } from "./calendar";

const month = new Date(2026, 11, 1);

function Multiple() {
  const [days, setDays] = useState<Date[] | undefined>([new Date(2026, 11, 4), new Date(2026, 11, 11)]);
  return <Calendar mode="multiple" locale={enGB} defaultMonth={month} selected={days} onSelect={setDays} />;
}

const meta = {
  title: "Primitives/Calendar",
  component: Calendar,
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

// Post a Call: several separate nights, one Call each.
export const SeveralNights: Story = {
  render: () => <Multiple />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /18 December/ }));
    await expect(canvas.getByRole("button", { name: /18 December.*selected/ })).toBeVisible();
  },
};
export const OneDate: Story = { args: { mode: "single", locale: enGB, defaultMonth: month, selected: new Date(2026, 11, 4) } };
