import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { applicantsCopy } from "@/i18n/app/applicants";
import { sampleApplications, sampleCall } from "@/app/dev/fixtures/applicants";
import { fitWithCall } from "./fit";
import { ConfirmActDialog } from "./confirm-act-dialog";

const now = new Date("2026-09-01T12:00:00Z");
const copy = applicantsCopy("en");
const call = sampleCall("en");
const apps = sampleApplications("en", now);
const nightTram = apps.find((a) => a.id === "night-tram")!;
const lowEnd = { ...apps.find((a) => a.id === "low-end")!, status: "retained" as const };
const list = (items: string[]) => new Intl.ListFormat("en").format(items);
const equipment = (a: typeof nightTram) => fitWithCall(a, call, copy.fit, list).filter((r) => r.kind === "equipment");

const meta = {
  title: "Screens/Confirm an act",
  component: ConfirmActDialog,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    onOpenChange: fn(),
    application: nightTram,
    call,
    copy,
    meta: "Indie · 3 members",
    confirmedActs: ["Les Marées"],
    others: { shortlisted: 1, pending: 4 },
    equipment: equipment(nightTram),
    onConfirm: fn(),
  },
} satisfies Meta<typeof ConfirmActDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// They already said yes: confirming puts them on the lineup now.
export const TheyAlreadySaidYes: Story = {
  play: async ({ args, userEvent }) => {
    await waitFor(() => expect(screen.getByText("Confirmed on their side")).toBeVisible());
    await expect(screen.getByText("2 of 3 acts confirmed")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Confirm Night Tram" }));
    await expect(args.onConfirm).toHaveBeenCalledWith({ raise: false });
  },
};

// They haven't answered yet: this offers them the slot; the count doesn't move.
export const OfferTheSlot: Story = {
  args: { application: lowEnd, meta: "Indie · 4 members", equipment: equipment(lowEnd), others: { shortlisted: 1, pending: 3 } },
  play: async () => {
    await waitFor(() => expect(screen.getByRole("button", { name: "Offer The Low End the slot" })).toBeVisible());
    await expect(screen.getByText("1 of 3 acts confirmed")).toBeVisible();
  },
};

// Every slot is taken: the dialog says so and offers to raise the acts wanted.
export const LineupAlreadyFull: Story = {
  args: { confirmedActs: ["Les Marées", "Paper Lanterns", "Velours"] },
  play: async ({ args, userEvent }) => {
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("All 3 slots are filled"));
    await userEvent.click(screen.getByRole("button", { name: "Raise to 4 acts and confirm" }));
    await expect(args.onConfirm).toHaveBeenCalledWith({ raise: true });
  },
};
