import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import { contactRoleCopy } from "@/i18n/app/contact-roles";
import { Field } from "./field";
import { ContactRoleField } from "./contact-role-field";

const meta = {
  title: "Showtime/ContactRoleField",
  component: ContactRoleField,
  args: { id: "role", copy: contactRoleCopy("en"), value: "", onChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-xs">
        <Field label="Role (optional)" htmlFor={args.id}>
          <ContactRoleField
            {...args}
            value={value}
            onChange={(role) => {
              setValue(role);
              args.onChange(role);
            }}
          />
        </Field>
      </div>
    );
  },
} satisfies Meta<typeof ContactRoleField>;

export default meta;
type Story = StoryObj<typeof meta>;

// One of the usual roles.
export const PickARole: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByLabelText("Role (optional)"), "Sound engineer");
    await expect(args.onChange).toHaveBeenLastCalledWith("Sound engineer");
    await expect(canvas.queryByLabelText("Their role")).toBeNull();
  },
};

// « Other » opens a text field for the role.
export const Other: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByLabelText("Role (optional)"), "Other");
    await userEvent.type(canvas.getByLabelText("Their role"), "Bar manager");
    await expect(args.onChange).toHaveBeenLastCalledWith("Bar manager");
  },
};

// A saved role that isn't in the list shows as « Other » with its text.
export const SavedOtherRole: Story = { args: { value: "Lighting", copy: contactRoleCopy("en") } };
export const French: Story = { args: { copy: contactRoleCopy("fr"), value: "Ingé son" } };
