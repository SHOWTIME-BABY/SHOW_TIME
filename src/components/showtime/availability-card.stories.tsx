import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AvailabilityCard } from "./availability-card";

const meta = {
  title: "Showtime/AvailabilityCard",
  component: AvailabilityCard,
  args: {
    call: {
      venueName: "Supersonic",
      coverSrc: "/photos/bass-in-the-haze.jpg",
      payType: "Fixed rate",
      payAmount: "€100",
      dateLine: "Sat 10 Oct · Indie weekend",
      genres: ["Rock", "Indie", "Post-punk"],
      countLine: "Looking for 3 acts",
    },
  },
  decorators: [(Story) => <div className="max-w-96">{Story()}</div>],
} satisfies Meta<typeof AvailabilityCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FixedRate: Story = {};
export const DoorSplitNoTitle: Story = {
  args: {
    call: {
      venueName: "Le Truskel",
      payType: "Door split",
      payAmount: "70 / 30",
      dateLine: "Thu 24 Sept · Rock, Metal",
      genres: ["Rock", "Metal"],
      countLine: "1 of 2 acts confirmed",
    },
  },
};
