import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Field, fieldIds } from "./field";
import { CityField, type CitySuggestion, type CityValue } from "./city-field";

// A fake town list, so stories don't call the real service.
const towns: CitySuggestion[] = [
  { name: "Montreuil", area: "Seine-Saint-Denis (93)", lat: 48.86, lng: 2.44 },
  { name: "Montpellier", area: "Hérault (34)", lat: 43.61, lng: 3.88 },
  { name: "Montauban", area: "Tarn-et-Garonne (82)", lat: 44.02, lng: 1.36 },
  { name: "Paris", area: "Paris (75)", lat: 48.86, lng: 2.35 },
];
const fakeSearch = async (q: string) => towns.filter((t) => t.name.toLowerCase().startsWith(q.toLowerCase()));

function Demo({ initial }: { initial: CityValue }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="flex max-w-96 flex-col gap-sm">
      <Field label="City" htmlFor="city">
        <CityField id="city" value={value} onChange={setValue} search={fakeSearch} listLabel="Towns" describedBy={fieldIds("city").message} />
      </Field>
      <p className="text-caption text-muted-foreground">{value.lat !== undefined ? `Saved with its position (${value.lat}, ${value.lng})` : "No position yet"}</p>
    </div>
  );
}

const meta = {
  title: "Showtime/CityField",
  component: Demo,
  args: { initial: { name: "" } },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Picked: Story = { args: { initial: { name: "Paris", lat: 48.86, lng: 2.35 } } };
export const PickWithKeyboard: Story = {
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "City" });
    await userEvent.type(field, "Mont");
    await waitFor(() => expect(canvas.getByRole("listbox", { name: "Towns" })).toBeVisible());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(field).toHaveValue("Montpellier");
    await expect(canvas.getByText(/Saved with its position/)).toBeVisible();
  },
};
