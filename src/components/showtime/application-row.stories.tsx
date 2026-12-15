import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Button } from "@/components/ui/button";
import { ApplicationRow } from "./application-row";

const meta = {
  title: "Showtime/ApplicationRow",
  component: ApplicationRow,
  args: {
    lang: "en",
    href: "#",
    application: {
      venueName: "La Dame de Canton",
      coverSrc: "/photos/bass-in-the-haze.jpg",
      when: "Tue 15 Sept · 20:00 · Indie concert",
      status: "pending",
      note: "Applied Fri 11 Sept · applications close Mon 14 Sept",
    },
  },
  decorators: [(Story) => <ul className="max-w-120"><li>{Story()}</li></ul>],
} satisfies Meta<typeof ApplicationRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {};

// The artist's move: pink next step, buttons under the row and outside the link.
export const ShortlistedYourMove: Story = {
  args: {
    application: {
      venueName: "L’Atelier du Label",
      coverSrc: "/photos/at-the-mic.jpg",
      when: "Fri 2 Oct · 20:00 · Label night",
      status: "retained",
      nextStep: "L’Atelier du Label offered you the slot. Confirm to join the bill.",
    },
    actions: (
      <>
        <Button size="sm">Confirm availability</Button>
        <Button size="sm" variant="outline">Message</Button>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /L’Atelier du Label/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm availability" })).toBeVisible();
  },
};

export const ConfirmedNoPhoto: Story = {
  args: { application: { venueName: "Le Grand Ampli", when: "Sat 26 Sept · 20:00 · Garage, Punk", status: "accepted", note: "2 of 3 acts confirmed" } },
};
export const Declined: Story = {
  args: { application: { venueName: "Les Vinyles", when: "Fri 18 Sept · 20:00 · Post-punk", status: "declined", note: "Decided Wed 9 Sept" } },
};
