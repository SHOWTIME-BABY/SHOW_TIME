import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const meta = {
  title: "Primitives/Tabs",
  component: Tabs,
  render: () => (
    <Tabs defaultValue="upcoming" className="max-w-60">
      <TabsList>
        <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
        <TabsTrigger value="past">Past</TabsTrigger>
      </TabsList>
      <TabsContent value="upcoming" className="text-label">Indie concert · Fri 4 Dec</TabsContent>
      <TabsContent value="past" className="text-label">Garage concert · Sat 14 Nov</TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

// The Calls rail's Upcoming / Past. Status splits with counts use PillTabs instead.
export const UpcomingPast: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Past" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Garage concert");
  },
};
