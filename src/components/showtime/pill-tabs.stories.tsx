import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Tabs as TabsPrimitive } from "radix-ui";
import { PillTab, PillTabsList } from "./pill-tabs";

function Example() {
  return (
    <TabsPrimitive.Root defaultValue="active" className="flex max-w-90 flex-col gap-md">
      <PillTabsList aria-label="Applications by status">
        <PillTab value="active" count={4}>Active</PillTab>
        <PillTab value="confirmed" count={2}>Confirmed</PillTab>
        <PillTab value="shortlisted" count="2/3">Shortlisted</PillTab>
      </PillTabsList>
      <TabsPrimitive.Content value="active" className="text-body">Four applications in progress.</TabsPrimitive.Content>
      <TabsPrimitive.Content value="confirmed" className="text-body">Two gigs.</TabsPrimitive.Content>
      <TabsPrimitive.Content value="shortlisted" className="text-body">Two of three slots.</TabsPrimitive.Content>
    </TabsPrimitive.Root>
  );
}

const meta = {
  title: "Showtime/PillTabs",
  component: PillTabsList,
  render: () => <Example />,
} satisfies Meta<typeof PillTabsList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Confirmed/ }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Two gigs.");
  },
};
