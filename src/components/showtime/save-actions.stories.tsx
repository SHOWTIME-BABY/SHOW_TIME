import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";
import { profileSaveCopy } from "@/i18n/app/profile-save";
import { SaveActions } from "./save-actions";

const meta = {
  title: "Showtime/SaveActions",
  component: SaveActions,
  args: { copy: profileSaveCopy("en"), layout: "section", dirty: true, onSave: fn(), onCancel: fn() },
  render: (args) => (
    <div className="max-w-xl rounded-card border bg-card p-inset-lg">
      <p className="text-body text-muted-foreground">The section&apos;s fields go here.</p>
      <SaveActions {...args} />
    </div>
  ),
} satisfies Meta<typeof SaveActions>;

export default meta;
type Story = StoryObj<typeof meta>;

// Per section, something changed: Save and Cancel are active.
export const SectionChanged: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalled();
  },
};

// Per section, nothing changed: both there, disabled.
export const SectionClean: Story = {
  args: { dirty: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled();
  },
};

export const SectionSaving: Story = { args: { saving: true } };

// One bar for the page, stuck to the bottom of the screen while something is unsaved.
export const Bar: Story = {
  args: { layout: "bar" },
  render: (args) => (
    <div className="flex max-w-3xl flex-col gap-md">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-40 rounded-card border bg-card" />
      ))}
      <SaveActions {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "Unsaved changes" })).toBeVisible();
  },
};

// Nothing to save: the bar isn't there.
export const BarClean: Story = {
  args: { layout: "bar", dirty: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("region", { name: "Unsaved changes" })).toBeNull();
  },
};
