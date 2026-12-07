import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent } from "storybook/test";
import { profileSaveCopy } from "@/i18n/app/profile-save";
import { UnsavedChangesDialog } from "./unsaved-changes-dialog";

const meta = {
  title: "Showtime/UnsavedChangesDialog",
  component: UnsavedChangesDialog,
  args: { copy: profileSaveCopy("en"), open: true, onOpenChange: fn(), sections: ["Genres"], onSave: fn(), onDiscard: fn() },
} satisfies Meta<typeof UnsavedChangesDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// Save per section: only the open section can be unsaved.
export const OneSection: Story = {
  play: async ({ args }) => {
    const dialog = await screen.findByRole("dialog", { name: "Save your changes?" });
    await expect(dialog).toHaveTextContent("Your changes to “Genres” aren't saved yet.");
    await userEvent.click(screen.getByRole("button", { name: "Don't save" }));
    await expect(args.onDiscard).toHaveBeenCalled();
  },
};

// One save bar: every changed section is named.
export const SeveralSections: Story = {
  args: { sections: ["Basics", "Photos", "Genres"] },
  play: async () => {
    await expect(await screen.findByRole("dialog")).toHaveTextContent("“Basics”, “Photos” and “Genres”");
  },
};

export const French: Story = { args: { copy: profileSaveCopy("fr"), sections: ["Genres"] } };

export const Saving: Story = { args: { saving: true } };

// The save failed: the dialog stays and says so.
export const Failed: Story = {
  args: { failed: true },
  play: async () => {
    await expect(await screen.findByRole("alert")).toHaveTextContent("didn't save");
  },
};
