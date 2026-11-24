import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StepList } from "./step-list";

const steps = [
  { title: "Basics", description: "Name, type, address", href: "#basics" },
  { title: "Photos", description: "What artists see first", href: "#photos" },
  { title: "Your stage", description: "Gear acts can use", href: "#stage" },
  { title: "Review & publish", description: "See it as an artist", href: "#review" },
];

const meta = {
  title: "Showtime/StepList",
  component: StepList,
  args: { steps, current: 0, "aria-label": "Venue setup" },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof StepList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {};
export const MiddleStep: Story = { args: { current: 2 } };
export const LastStep: Story = { args: { current: 3 } };
