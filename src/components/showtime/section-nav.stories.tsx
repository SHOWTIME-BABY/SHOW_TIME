import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Tabs as TabsPrimitive } from "radix-ui";
import { SectionNav } from "./section-nav";

const items = [
  { value: "basics", title: "Basics", summary: "La Dame de Canton · Bar", done: true },
  { value: "photos", title: "Photos", summary: "6 photos", done: true },
  { value: "links", title: "Links", summary: "Add your website", done: false },
];

function Example() {
  return (
    <TabsPrimitive.Root defaultValue="basics" orientation="vertical" className="grid max-w-2xl grid-cols-[16rem_1fr] gap-md">
      <SectionNav items={items} aria-label="Profile sections" doneLabel="complete" />
      {items.map((i) => (
        <TabsPrimitive.Content key={i.value} value={i.value} className="text-body">
          {i.title} panel
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}

const meta = {
  title: "Showtime/SectionNav",
  component: SectionNav,
  args: { items, "aria-label": "Profile sections", doneLabel: "complete" },
  render: () => <Example />,
} satisfies Meta<typeof SectionNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tab", { name: /Photos ?, complete/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: /Links/ }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Links panel");
  },
};
