import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { ChoiceCards } from "./choice-cards";

const options = [
  { value: "artist", title: "I play", description: "Artist, band or solo act. Find nights, apply with your music, play." },
  { value: "venue", title: "I book", description: "Venue or bar. Post the nights you need filled and choose your acts." },
];

function Example() {
  const [value, setValue] = useState("artist");
  return <ChoiceCards options={options} value={value} onValueChange={setValue} aria-label="Are you an artist or a venue?" className="max-w-90" />;
}

const meta = {
  title: "Showtime/ChoiceCards",
  component: ChoiceCards,
  args: { options, value: "artist", onValueChange: () => {}, "aria-label": "Are you an artist or a venue?" },
  render: () => <Example />,
} satisfies Meta<typeof ChoiceCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /I book/ }));
    await expect(canvas.getByRole("radio", { name: /I book/ })).toBeChecked();
  },
};
