import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, waitFor, within } from "storybook/test";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { gearModels } from "@/app/dev/fixtures/gear-models";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { groupEquipment, groupModels } from "./equipment-groups";
import { OnboardingShell } from "./onboarding-shell";
import { StageStep } from "./stage-step";

const meta = {
  title: "Screens/Venue onboarding/Your stage",
  component: StageStep,
  parameters: { layout: "fullscreen" },
  args: {
    copy: venueOnboardingCopy("en"),
    groups: groupEquipment(equipmentTags, venueOnboardingCopy("en"), "en"),
    models: groupModels(gearModels),
    defaultValue: ["main-pa-speakers", "vocal-mic-dynamic"],
    backHref: "#",
    onContinue: fn(),
  },
  decorators: [
    (Story, { args }) => (
      <OnboardingShell copy={args.copy} current={2} saveAndExitHref="#">
        {Story()}
      </OnboardingShell>
    ),
  ],
} satisfies Meta<typeof StageStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SomeTicked: Story = {};
export const NothingTicked: Story = { args: { defaultValue: [] } };
export const French: Story = {
  args: { copy: venueOnboardingCopy("fr"), groups: groupEquipment(equipmentTags, venueOnboardingCopy("fr"), "fr") },
};

export const TickAndContinue: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Full drum kit" }));
    await expect(canvas.getByText("3 of 44 ticked")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Continue to review" }));
    await expect(args.onContinue).toHaveBeenCalledWith({ ticked: ["main-pa-speakers", "vocal-mic-dynamic", "full-drum-kit"], gear: {} });
  },
};

// Details are optional: open the panel, pick a model, leave with "Add details later"; the summary shows.
export const AddModelThenLater: Story = {
  play: async ({ canvas, userEvent, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Vocal mic - dynamic: + Add the model (optional)" }));
    const page = within(canvasElement.ownerDocument.body);
    const panel = await page.findByRole("dialog", { name: "Vocal mic - dynamic" });
    await expect(within(panel).getByText(/You can skip this and come back to it any time/)).toBeVisible();
    await userEvent.type(within(panel).getByRole("combobox", { name: "Which model?" }), "SM58");
    await userEvent.click(await within(panel).findByRole("option", { name: /Shure SM58/ }));
    await userEvent.click(within(panel).getByRole("button", { name: "One more" }));
    await userEvent.click(within(panel).getByRole("button", { name: "Add details later" }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByRole("button", { name: "Vocal mic - dynamic: Shure SM58 ×2" })).toBeVisible();
  },
};

// A model that isn't listed is kept as typed.
export const ModelNotListed: Story = {
  play: async ({ canvas, userEvent, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Main PA speakers (tops): + Add the model (optional)" }));
    const panel = within(await within(canvasElement.ownerDocument.body).findByRole("dialog"));
    await userEvent.type(panel.getByRole("combobox", { name: "Which model?" }), "Funktion One Res 2");
    await userEvent.click(await panel.findByRole("option", { name: /Not listed\? Add/ }));
    await expect(panel.getByText("Funktion")).toBeVisible();
    await expect(panel.getByText("One Res 2")).toBeVisible();
  },
};
