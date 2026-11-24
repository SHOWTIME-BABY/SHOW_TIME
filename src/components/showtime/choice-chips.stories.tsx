import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ChoiceChips } from "./choice-chips";

const meta = {
  title: "Showtime/ChoiceChips",
  component: ChoiceChips,
} satisfies Meta<typeof ChoiceChips>;

export default meta;
type Story = StoryObj<typeof meta>;

const venueTypes = [
  { value: "bar", label: "Bar" },
  { value: "cafe_concert", label: "Café-concert" },
  { value: "club", label: "Club" },
  { value: "concert_hall", label: "Concert hall" },
];

const genres = ["Rock", "Indie", "Pop", "Punk", "Garage", "Jazz", "Blues", "Folk"].map((label) => ({
  value: label.toLowerCase(),
  label,
}));

function SingleDemo() {
  const [value, setValue] = useState("bar");
  return <ChoiceChips type="single" aria-label="Venue type" options={venueTypes} value={value} onValueChange={setValue} />;
}

function MultipleDemo({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <ChoiceChips type="multiple" aria-label="Genres" options={genres} value={value} onValueChange={setValue} max={5} />
  );
}

// `args` satisfy the component's props for Storybook's types; `render` drives the real state.
const single = { type: "single" as const, options: venueTypes, value: "bar", onValueChange: () => {} };
const multiple = { type: "multiple" as const, options: genres, value: [] as string[], onValueChange: () => {} };

export const Single: Story = {
  args: single,
  render: () => <SingleDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Club" }));
    await expect(canvas.getByRole("radio", { name: "Club" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Bar" })).not.toBeChecked();
  },
};

export const MultipleUnderMax: Story = {
  args: multiple,
  render: () => <MultipleDemo initial={["rock", "garage"]} />,
};

// "Pick 1 to 5": once five are on, the rest are disabled until one is turned off.
export const MultipleAtMax: Story = {
  args: multiple,
  render: () => <MultipleDemo initial={["rock", "garage", "punk", "indie", "pop"]} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "Jazz" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Pop" }));
    await expect(canvas.getByRole("button", { name: "Jazz" })).toBeEnabled();
  },
};
