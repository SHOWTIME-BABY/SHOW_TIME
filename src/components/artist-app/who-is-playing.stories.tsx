import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { sampleArtist } from "@/app/dev/fixtures/artist-calls";
import { WhoIsPlaying, type NightLineup } from "./who-is-playing";

const artist = sampleArtist("en");
const equipment = equipmentTags.map((e) => ({ value: e.slug, label: e.label_en }));

function Example() {
  const [night, setNight] = useState<NightLineup>({ coming: artist.members!.map((m) => m.id), changes: [] });
  return (
    <div className="max-w-md">
      <WhoIsPlaying copy={artistAppCopy("en").apply.playing} members={artist.members!} bandNeeds={artist.bandNeeds!} equipment={equipment} value={night} onChange={setNight} showError />
      <output aria-label="changes" className="text-caption text-muted-foreground">
        {JSON.stringify(night.changes)}
      </output>
    </div>
  );
}

const meta = {
  title: "Screens/Who is playing",
  component: WhoIsPlaying,
  render: () => <Example />,
  args: { copy: artistAppCopy("en").apply.playing, members: artist.members!, bandNeeds: artist.bandNeeds!, equipment, value: { coming: [], changes: [] }, onChange: () => {} },
} satisfies Meta<typeof WhoIsPlaying>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    // Everyone by default (review 28 Nov 2026).
    await expect(canvas.getByRole("group", { name: "Who's playing this night?" })).toBeVisible();
    await expect(canvas.getByText("4 of 4 playing")).toBeVisible();
    const needs = canvas.getByRole("toolbar", { name: "Needs for this night" });
    await expect(within(needs).getByRole("button", { name: "Bass combo amp" })).toHaveAttribute("aria-pressed", "true");
    // Max isn't playing: his bass amp goes.
    await userEvent.click(canvas.getByLabelText(/^Max/));
    await expect(within(needs).queryByRole("button", { name: "Bass combo amp" })).toBeNull();
    // This time they bring their own drum kit.
    await userEvent.click(within(needs).getByRole("button", { name: "Full drum kit" }));
    await expect(canvas.getByRole("status", { name: "changes" })).toHaveTextContent('"remove"');
    // And need a kick pedal.
    await userEvent.click(canvas.getByRole("button", { name: "Add a need" }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("button", { name: "Kick pedal" }));
    await waitFor(() => expect(within(needs).getByRole("button", { name: "Kick pedal" })).toHaveAttribute("aria-pressed", "true"));
    // Deselect all, then Select all.
    await userEvent.click(canvas.getByRole("button", { name: "Select all" }));
    await expect(canvas.getByText("4 of 4 playing")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Deselect all" }));
    await expect(canvas.getByText("Pick at least one member.", { selector: "[role=alert]" })).toBeVisible();
  },
};
