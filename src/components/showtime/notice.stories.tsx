import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Notice } from "./notice";

const meta = {
  title: "Showtime/Notice",
  component: Notice,
  args: { children: "La Boule Noire cancelled this night." },
  decorators: [(Story) => <div className="max-w-90">{Story()}</div>],
} satisfies Meta<typeof Notice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Warning: Story = { args: { tone: "warning", children: "Bring your own drum kit and bass amp: Le Truskel doesn't have them." } };
export const Success: Story = { args: { tone: "success", role: "status", children: "You're on the lineup at La Boule Noire." } };
export const InfoWithAction: Story = {
  args: {
    tone: "info",
    role: "status",
    children: "This is how venues see you when you apply.",
    action: (
      <Button size="sm" variant="outline">
        Back to my profile
      </Button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("how venues see you");
    await expect(canvas.getByRole("button", { name: "Back to my profile" })).toBeVisible();
  },
};
