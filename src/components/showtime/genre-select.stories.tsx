import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { Label } from "@/components/ui/label";
import { GenreSelect } from "./genre-select";

const options = genreTags.map((g) => ({ value: g.slug, label: g.label_en }));
const copy = { placeholder: "Search genres", popular: "Popular:", noMatch: "No genre found.", remove: "removed" };

function Demo({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="flex max-w-155 flex-col gap-sm">
      <Label htmlFor="story-genres">Looking for</Label>
      <GenreSelect inputId="story-genres" options={options} value={value} onChange={setValue} popular={["folk", "electronic", "jazz"]} copy={copy} />
    </div>
  );
}

const meta = {
  title: "Showtime/GenreSelect",
  component: GenreSelect,
  args: { options, value: [], onChange: () => {}, inputId: "story-genres", copy },
} satisfies Meta<typeof GenreSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SomePicked: Story = { render: () => <Demo initial={["rock", "indie", "post-punk"]} /> };

// A popular chip adds the genre and leaves the row.
export const AddFromPopular: Story = {
  render: () => <Demo initial={[]} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Folk" }));
    await expect(canvas.queryByRole("button", { name: "Folk" })).toBeNull();
    await expect(canvas.getByText("Folk")).toBeVisible();
  },
};
