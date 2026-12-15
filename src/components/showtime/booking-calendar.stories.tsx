import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { BookingCalendar, type BookingCalendarCopy, type CalendarCall } from "./booking-calendar";

const copy: BookingCalendarCopy = {
  legend: { label: "Legend", open: "Open", complete: "Lineup complete", newApplications: "New applications" },
  newCount: "{n} new",
  newCountRest: " applications",
  dayCall: "{title}, doors {doors}, {confirmed} of {total} acts confirmed",
  today: "today",
  dayEmpty: "no Call",
};

const calls: CalendarCall[] = [
  { id: "c5", date: "2026-09-05", title: "Jazz night", doors: "21:00", status: "filled", confirmed: 3, total: 3, newApplications: 0 },
  { id: "c12", date: "2026-09-12", title: "Garage concert", doors: "20:30", status: "open", confirmed: 0, total: 2, newApplications: 0 },
  { id: "c15", date: "2026-09-15", title: "Indie concert", doors: "20:00", status: "partially_filled", confirmed: 1, total: 3, newApplications: 4 },
  { id: "c19", date: "2026-09-19", title: "Post-punk double bill", doors: "21:00", status: "open", confirmed: 0, total: 2, newApplications: 5 },
  { id: "c26", date: "2026-09-26", title: "Folk evening", doors: "20:30", status: "filled", confirmed: 2, total: 2, newApplications: 0 },
  { id: "c03", date: "2026-10-03", title: "Rock night", doors: "21:00", status: "open", confirmed: 0, total: 3, newApplications: 0 },
  { id: "cx", date: "2026-09-22", title: "Cancelled night", doors: "20:00", status: "cancelled", confirmed: 0, total: 2, newApplications: 0 },
];

function Example({ lang = "en" as const }: { lang?: "en" | "fr" }) {
  const [selected, setSelected] = useState("2026-09-15");
  return (
    <div className="max-w-3xl">
      <BookingCalendar copy={copy} lang={lang} calls={calls} month="2026-09" today="2026-09-10" selected={selected} onSelect={setSelected} />
      <p role="status" className="mt-2 text-caption text-muted-foreground">
        Selected: {selected}
      </p>
    </div>
  );
}

const meta = {
  title: "Showtime/BookingCalendar",
  component: BookingCalendar,
  args: { copy, lang: "en", calls, month: "2026-09", today: "2026-09-10", onSelect: () => {} },
  render: () => <Example />,
} satisfies Meta<typeof BookingCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Month: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /Tuesday 15 September, Indie concert, doors 20:00, 1 of 3 acts confirmed, 4 new applications/ })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: /Thursday 10 September \(today\), no Call/ })).toBeVisible();
    // Cancelled Calls stay off the month.
    await expect(canvas.getByRole("button", { name: /Tuesday 22 September, no Call/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Saturday 19 September/ }));
    await expect(canvas.getByRole("status")).toHaveTextContent("2026-09-19");
  },
};
