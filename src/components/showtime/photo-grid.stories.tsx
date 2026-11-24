import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor, within } from "storybook/test";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { PhotoGrid, type GridPhoto } from "./photo-grid";

const copy = venueOnboardingCopy("en").photos.grid;
const samples: GridPhoto[] = [
  { id: "a", src: "/photos/bass-in-the-haze.jpg" },
  { id: "b", src: "/photos/at-the-mic.jpg" },
];

function Demo({ initial }: { initial: GridPhoto[] }) {
  const [photos, setPhotos] = useState(initial);
  return <PhotoGrid photos={photos} copy={copy} onChange={setPhotos} onAddFiles={() => {}} />;
}

const meta = {
  title: "Showtime/PhotoGrid",
  component: PhotoGrid,
  args: { photos: samples, copy, onChange: () => {}, onAddFiles: () => {} },
  decorators: [(Story) => <div className="max-w-155">{Story()}</div>],
} satisfies Meta<typeof PhotoGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithPhotos: Story = { render: () => <Demo initial={samples} /> };

export const Empty: Story = { render: () => <Demo initial={[]} /> };

// The keyboard path: the ⋯ menu makes photo 2 the cover.
export const MakeCoverFromMenu: Story = {
  render: () => <Demo initial={samples} />,
  play: async ({ canvas, userEvent, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "More actions for photo 2" }));
    const menu = within(canvasElement.ownerDocument.body);
    await userEvent.click(await menu.findByRole("menuitem", { name: "Make it the cover" }));
    await waitFor(() => expect(canvas.getAllByRole("img")[0]).toHaveAttribute("src", "/photos/at-the-mic.jpg"));
  },
};

export const RemoveWithButton: Story = {
  render: () => <Demo initial={samples} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove photo 1" }));
    await expect(canvas.getAllByRole("img")).toHaveLength(1);
    await expect(canvas.getByText("Cover")).toBeVisible();
  },
};
