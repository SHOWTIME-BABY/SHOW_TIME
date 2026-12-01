import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { settingsCopy } from "@/i18n/app/settings";
import { Button } from "@/components/ui/button";
import { sampleArtistAffected, sampleVenueAffected } from "@/app/dev/fixtures/settings";
import { DeleteAccountDialog } from "./delete-account-dialog";

const meta = {
  title: "Showtime/DeleteAccountDialog",
  component: DeleteAccountDialog,
  args: {
    copy: settingsCopy("en").deleteDialog,
    side: "venue",
    name: "La Dame de Canton",
    affected: sampleVenueAffected("en"),
    onDownload: fn(),
    onConfirm: fn(),
    trigger: <Button variant="outline">Delete…</Button>,
  },
} satisfies Meta<typeof DeleteAccountDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// The red button works only once the venue's name is typed (any case).
export const Venue: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete…" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete La Dame de Canton's account?" });
    await expect(dialog).toHaveTextContent("2 upcoming Calls will be cancelled");
    const confirm = screen.getByRole("button", { name: "Delete account" });
    await expect(confirm).toBeDisabled();
    const field = screen.getByRole("textbox", { name: "Type La Dame de Canton to confirm" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.type(field, "la dame de canton");
    await expect(confirm).toBeEnabled();
    await userEvent.click(confirm);
    await expect(args.onConfirm).toHaveBeenCalled();
  },
};

export const Artist: Story = { args: { side: "artist", name: "The Low End", affected: sampleArtistAffected("en") } };

export const NothingUpcoming: Story = { args: { affected: [] } };

export const French: Story = { args: { copy: settingsCopy("fr").deleteDialog, affected: sampleVenueAffected("fr") } };
