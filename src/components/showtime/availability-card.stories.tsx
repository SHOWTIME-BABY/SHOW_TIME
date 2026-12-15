import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AvailabilityCard } from "./availability-card";

const meta = {
  title: "Showtime/AvailabilityCard",
  component: AvailabilityCard,
  args: {
    call: {
      venueName: "La Dame de Canton",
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

// The artist feed's card: date in the accent colour, status beside the count line.
export const Row: Story = {
  args: {
    layout: "row",
    href: "#",
    call: {
      venueName: "La Dame de Canton",
      coverSrc: "/photos/bass-in-the-haze.jpg",
      payType: "Fixed rate",
      payAmount: "€100",
      dateLine: "Tue 15 Sept",
      genres: ["Rock", "Indie", "Post-punk"],
      countLine: "1 of 3 acts confirmed",
      when: "Tue 15 Sept · 20:00",
      subtitle: "Indie concert",
      status: "partially_filled",
    },
  },
};

// Logged-out visitors (decided 2 Dec 2026): the pay is for artists who signed up.
export const PayHiddenForVisitors: Story = {
  args: {
    call: {
      venueName: "La Dame de Canton",
      coverSrc: "/photos/bass-in-the-haze.jpg",
      payType: "",
      payHidden: "Sign up to see the pay",
      dateLine: "Sat 10 Oct · Indie weekend",
      genres: ["Rock", "Indie", "Post-punk"],
      countLine: "Looking for 3 acts",
    },
  },
};

export const RowPayHidden: Story = {
  args: {
    ...Row.args,
    call: { ...Row.args!.call!, payType: "", payAmount: undefined, payHidden: "Sign up to see the pay" },
  },
};
