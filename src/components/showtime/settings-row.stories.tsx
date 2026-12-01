import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { BellIcon } from "lucide-react";
import { expect, userEvent } from "storybook/test";
import { Button } from "@/components/ui/button";
import { ListCard } from "./list-card";
import { SettingsRow } from "./settings-row";

const meta = {
  title: "Showtime/SettingsRow",
  // No component/args here: SettingsRow's right side is a union (switch | href | action), so each
  // story renders its own rows.
  decorators: [(Story) => <div className="max-w-120">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Switches() {
  const [on, setOn] = useState(true);
  return (
    <ListCard aria-label="Notifications">
      <SettingsRow title="New applications" note="An act applied to one of your Calls" switch={{ checked: on, onCheckedChange: setOn }} />
      <SettingsRow title="An act dropped out" note="Always on: you may need to find someone fast" switch={{ checked: true, disabled: true }} />
    </ListCard>
  );
}

// The whole row toggles the switch; an always-on kind is dimmed and says why.
export const WithSwitch: Story = {
  render: () => <Switches />,
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch", { name: "New applications" });
    await expect(sw).toHaveAccessibleDescription("An act applied to one of your Calls");
    await userEvent.click(canvas.getByText("New applications"));
    await expect(sw).not.toBeChecked();
    await expect(canvas.getByRole("switch", { name: "An act dropped out" })).toBeDisabled();
  },
};

// Phones: a row that opens a section of its own.
export const Link: Story = {
  render: () => (
    <ListCard aria-label="On Showtime">
      <SettingsRow icon={<BellIcon />} title="Notifications" note="7 of 9 on · daily email" href="#notifications" />
    </ListCard>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Notifications/ })).toHaveAttribute("href", "#notifications");
  },
};

export const WithActionAndTones: Story = {
  render: () => (
    <ListCard aria-label="Your data">
      <SettingsRow title="Download your data" note="We email you a link within a day" action={<Button variant="outline" size="sm">Request</Button>} />
      <SettingsRow title="On your phone" note="Comes with the Showtime app" value="Later" tone="muted" />
      <SettingsRow title="Delete account" note="This can't be undone." tone="destructive" action={<Button variant="outline" size="sm">Delete…</Button>} />
    </ListCard>
  ),
};
