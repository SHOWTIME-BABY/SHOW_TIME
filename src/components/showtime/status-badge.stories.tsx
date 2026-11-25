import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StatusBadge, type ApplicationStatus, type AvailabilityStatus } from "./status-badge";

const meta = {
  title: "Showtime/StatusBadge",
  component: StatusBadge,
  args: { group: "availability", status: "open", lang: "en" },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

const availability: AvailabilityStatus[] = ["open", "partially_filled", "filled", "cancelled"];
const application: ApplicationStatus[] = ["pending", "retained", "accepted", "declined", "withdrawn", "dropped_out"];

// One story per stored status value (ADR 0004).
export const AvailabilityOpen: Story = { args: { group: "availability", status: "open" } };
export const AvailabilityPartiallyFilled: Story = { args: { group: "availability", status: "partially_filled" } };
export const AvailabilityFilled: Story = { args: { group: "availability", status: "filled" } };
export const AvailabilityCancelled: Story = { args: { group: "availability", status: "cancelled" } };
export const ApplicationPending: Story = { args: { group: "application", status: "pending" } };
export const ApplicationRetained: Story = { args: { group: "application", status: "retained" } };
export const ApplicationAccepted: Story = { args: { group: "application", status: "accepted" } };
export const ApplicationDeclined: Story = { args: { group: "application", status: "declined" } };
export const ApplicationWithdrawn: Story = { args: { group: "application", status: "withdrawn" } };
export const ApplicationDroppedOut: Story = { args: { group: "application", status: "dropped_out" } };

export const AllInFrench: Story = {
  render: () => (
    <div className="flex flex-wrap gap-sm">
      {availability.map((status) => (
        <StatusBadge key={status} group="availability" status={status} lang="fr" />
      ))}
      {application.map((status) => (
        <StatusBadge key={status} group="application" status={status} lang="fr" />
      ))}
    </div>
  ),
};
