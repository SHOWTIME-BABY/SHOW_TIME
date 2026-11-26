import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command";

const models = ["Shure SM58", "Shure SM57", "Fender Twin Reverb", "Ampeg SVT", "Pearl Export kit"];

const meta = {
  title: "Primitives/Command",
  component: Command,
  render: () => (
    <Command className="max-w-sm rounded-card border">
      <CommandInput placeholder="Which model?" aria-label="Which model?" />
      <CommandList>
        <CommandEmpty>No model matches.</CommandEmpty>
        <CommandGroup heading="Models">
          {models.map((m) => (
            <CommandItem key={m}>{m}</CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  ),
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

// The search inside GearDetailsSheet.
export const GearSearch: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "shure");
    await expect(canvas.getAllByRole("option")).toHaveLength(2);
  },
};
