import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PlusIcon } from "lucide-react";
import { expect } from "storybook/test";
import { Button } from "./button";

const meta = {
  title: "Primitives/Button",
  component: Button,
  args: { children: "Post a Call" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary", children: "Save draft" } };
export const Outline: Story = { args: { variant: "outline", children: "Retain" } };
export const Ghost: Story = { args: { variant: "ghost", children: "Not yet" } };
export const Link: Story = { args: { variant: "link", children: "See the venue" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Cancel the Call" } };
export const Overlay: Story = {
  args: { variant: "overlay", size: "icon", className: "size-10", "aria-label": "Share", children: <PlusIcon /> },
  decorators: [(Story) => <div className="flex h-32 w-64 items-start justify-end rounded-card bg-gradient-to-br from-primary to-secondary p-inset-md">{Story()}</div>],
};
export const Large: Story = { args: { size: "lg", children: "Continue to photos" } };
export const Icon: Story = { args: { size: "icon", "aria-label": "Add", children: <PlusIcon /> } };
export const Disabled: Story = { args: { disabled: true } };

// Proves the shared preview loaded Showtime's CSS: an unstyled button would pass every other story.
// Pink = color.action.primary.default (#e682b8), 12px = radius.control,
// Button size lg = 48px on phones, 40px from md (48rem) up.
export const CssCheck: Story = {
  args: { size: "lg", children: "Continue to photos" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Continue to photos" });
    const style = getComputedStyle(button);
    await expect(style.backgroundColor).toBe("rgb(230, 130, 184)");
    await expect(style.borderRadius).toBe("12px");
    const wide = window.matchMedia("(min-width: 48rem)").matches;
    await expect(style.height).toBe(wide ? "40px" : "48px");
    await expect(style.fontFamily).toContain("Instrument Sans");
  },
};
