import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "@/components/ui/input";
import { CountedTextarea, Field, fieldIds } from "./field";

const meta = {
  title: "Showtime/Field",
  component: Field,
  args: { label: "Venue name", htmlFor: "story-field", children: null },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Field {...args}>
      <Input id="story-field" defaultValue="La Dame de Canton" />
    </Field>
  ),
};

export const WithHint: Story = {
  args: { label: "Capacity", hint: "Optional. Artists filter by capacity, so it helps the right acts find you." },
  render: (args) => (
    <Field {...args}>
      <Input id="story-field" inputMode="numeric" aria-describedby={fieldIds("story-field").message} />
    </Field>
  ),
};

export const WithError: Story = {
  args: { error: "Your venue needs a name." },
  render: (args) => (
    <Field {...args}>
      <Input id="story-field" aria-invalid aria-describedby={fieldIds("story-field").message} />
    </Field>
  ),
};

function CountedDemo() {
  const [text, setText] = useState("Free-entry rock bar near Bastille, live music six nights a week.");
  return (
    <Field label="In a few words" htmlFor="story-count">
      <CountedTextarea id="story-count" maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
    </Field>
  );
}

export const CountedTextareaField: Story = { render: () => <CountedDemo /> };
