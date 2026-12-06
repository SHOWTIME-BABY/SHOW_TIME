import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { ListCard, ListCardItem } from "./list-card";

const meta = {
  title: "Showtime/ListCard",
  component: ListCard,
  args: { children: null },
  decorators: [(Story) => <div className="max-w-90">{Story()}</div>],
} satisfies Meta<typeof ListCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {
  render: () => (
    <ListCard aria-label="Lineup">
      {[["Vocals + guitar", 1], ["Bass", 1], ["Drums", 1]].map(([name, n]) => (
        <ListCardItem key={name} className="justify-between">
          {name}
          <span className="text-muted-foreground tabular-nums">{n}</span>
        </ListCardItem>
      ))}
    </ListCard>
  ),
};

export const Links: Story = {
  render: () => (
    <ListCard aria-label="Gigs">
      <ListCardItem href="/dev/artist/en/gig/a-boule" className="justify-between">
        Le Grand Ampli <span className="text-caption text-muted-foreground">Upcoming</span>
      </ListCardItem>
      <ListCardItem href="https://bandcamp.com/" newTabLabel="(opens in a new tab)">
        Static Room (live)
      </ListCardItem>
    </ListCard>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Static Room.*new tab/ })).toHaveAttribute("target", "_blank");
  },
};

export const RunningOrder: Story = {
  render: () => (
    <ListCard as="ol" aria-label="Running order">
      <ListCardItem>1 · Velours</ListCardItem>
      <ListCardItem current>2 · The Low End · you</ListCardItem>
      <ListCardItem className="text-muted-foreground">3 · Open slot</ListCardItem>
    </ListCard>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("listitem", { current: true })).toHaveTextContent("The Low End");
  },
};

export const Buttons: Story = {
  args: {
    "aria-label": "Lineup",
    children: (
      <>
        <ListCardItem onClick={fn()}>
          <span className="flex-1">Léa · vocals</span>
        </ListCardItem>
        <ListCardItem onClick={fn()}>
          <span className="flex-1">Sam · drums</span>
        </ListCardItem>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
  },
};
