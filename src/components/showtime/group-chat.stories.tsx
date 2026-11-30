import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, within } from "storybook/test";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { sampleArtistGroupChats, sampleVenueGroupChat } from "@/app/dev/fixtures/group-chat";
import { GroupChat } from "./group-chat";

const chat = sampleArtistGroupChats("en", "2026-09-12")[0]!;

const meta = {
  title: "Showtime/GroupChat",
  component: GroupChat,
  parameters: { layout: "fullscreen" },
  args: { copy: groupChatCopy("en"), title: chat.title, people: chat.people, items: chat.items, canWrite: true, onSend: fn() },
  decorators: [(Story) => <div className="flex h-[40rem] flex-col">{Story()}</div>],
} satisfies Meta<typeof GroupChat>;

export default meta;
type Story = StoryObj<typeof meta>;

// As an act on the lineup: the venue and the other acts write, each run starts with the writer's name.
export const Default: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const list = canvas.getByRole("list", { name: "Group chat" });
    await expect(within(list).getByText("Le Grand Ampli")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Write to everyone…" }), "On our way{Enter}");
    await expect(args.onSend).toHaveBeenCalledWith("On our way");
  },
};

// The venue before its first message.
export const NotStarted: Story = {
  args: { ...(() => { const v = sampleVenueGroupChat("en", false); return { title: v.title, people: v.acts, items: v.items }; })(), notStarted: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/One message for every act on the lineup/)).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Write the first message to everyone…" })).toBeVisible();
  },
};

// A cancelled night: the history stays, nobody writes.
export const Cancelled: Story = {
  args: { canWrite: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("This night was cancelled. The chat is read-only.")).toBeVisible();
    await expect(canvas.queryByRole("textbox")).toBeNull();
  },
};

export const French: Story = {
  args: (() => {
    const fr = sampleArtistGroupChats("fr", "2026-09-12")[0]!;
    return { copy: groupChatCopy("fr"), title: fr.title, people: fr.people, items: fr.items };
  })(),
};
