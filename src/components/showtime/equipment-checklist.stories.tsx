import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { groupEquipment } from "@/components/venue-onboarding/equipment-groups";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { EquipmentChecklist } from "./equipment-checklist";

const groupsEn = groupEquipment(equipmentTags, venueOnboardingCopy("en"), "en");
const groupsFr = groupEquipment(equipmentTags, venueOnboardingCopy("fr"), "fr");

function Demo({ groups, initial }: { groups: typeof groupsEn; initial: string[] }) {
  const [value, setValue] = useState(initial);
  return <EquipmentChecklist groups={groups} value={value} onChange={setValue} />;
}

const meta = {
  title: "Showtime/EquipmentChecklist",
  component: EquipmentChecklist,
  args: { groups: groupsEn, value: [], onChange: () => {} },
  decorators: [(Story) => <div className="max-w-155">{Story()}</div>],
} satisfies Meta<typeof EquipmentChecklist>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SomeTicked: Story = {
  render: () => <Demo groups={groupsEn} initial={["main-pa-speakers", "mixing-console", "full-drum-kit"]} />,
};

export const French: Story = { render: () => <Demo groups={groupsFr} initial={["wedge-monitors"]} /> };

// All 47 tags (the drum kit split into parts on 28 Nov), in 10 groups; clicking a label ticks its box.
export const TickByLabel: Story = {
  render: () => <Demo groups={groupsEn} initial={[]} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(47);
    await expect(canvas.getAllByRole("group")).toHaveLength(10);
    await userEvent.click(canvas.getByText("Bass combo amp"));
    await expect(canvas.getByRole("checkbox", { name: "Bass combo amp" })).toBeChecked();
  },
};
