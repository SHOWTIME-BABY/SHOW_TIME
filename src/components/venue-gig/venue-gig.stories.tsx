import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { sampleVenueGig, sampleVenueThreads } from "@/app/dev/fixtures/venue-gig";
import { sampleVenueGroupChat } from "@/app/dev/fixtures/group-chat";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { CommunicationPanel, GigOverview } from "./gig-overview";
import { CallPageHeader } from "@/components/venue-app/call-page-header";
import { applicantsCopy } from "@/i18n/app/applicants";
import { GigMessages } from "./gig-messages";

const copy = venueGigCopy("en");

const meta = {
  title: "Screens/Venue Call page",
  component: GigOverview,
  parameters: { layout: "fullscreen" },
  args: { copy, gig: sampleVenueGig("en", "#"), onReorder: fn(), onConfirmSuggestion: fn(), onRequestKit: fn(), onDownloadKit: fn() },
} satisfies Meta<typeof GigOverview>;

export default meta;
type Story = StoryObj<typeof meta>;

// Press kits, on « Communication » since 15 Dec 2026 (round 2026-12-15-3): The Low End has no bio
// or links yet, so the venue asks for them in one tap (a message in their thread).
export const CommKitMissing: Story = {
  render: (args) => (
    <div className="mx-auto max-w-3xl p-inset-lg">
      <CommunicationPanel bare copy={copy} lang="en" acts={args.gig.acts} poster={args.gig.poster} onRequestKit={args.onRequestKit} onDownloadKit={args.onDownloadKit} />
    </div>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText(/Missing: a bio and links/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(`${copy.checklist.kitAsk}.*The Low End`) }));
    await expect(args.onRequestKit).toHaveBeenCalledWith("low-end", expect.stringContaining("a bio and links (Instagram, Linktree…)"));
  },
};

export const Overview: Story = {
  play: async ({ canvas, canvasElement, args }) => {
    const lineup = canvas.getByRole("list", { name: "Lineup and running order" });
    await expect(within(lineup).getAllByRole("listitem")[0]).toHaveTextContent("Les Marées");
    // Keyboard and screen-reader path: the row's ⋯ menu (a mouse drags the row by its handle).
    await userEvent.click(canvas.getByRole("button", { name: "More for The Low End" }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("menuitem", { name: "Move earlier" }));
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await expect(args.onReorder).toHaveBeenCalledWith(["low-end", "les-marees"]);
    await expect(canvas.getByText("The Low End moved to position 1.")).toBeInTheDocument();
    // The slot keeps its time: The Low End now plays 20:30.
    await expect(within(lineup).getAllByRole("listitem")[0]).toHaveTextContent(/The Low End.*20:30/);
    await expect(canvas.getByRole("region", { name: "Before the night" })).toHaveTextContent("1 left");
    await expect(canvas.getByRole("region", { name: "What the acts see" })).toHaveTextContent("€100 fixed per act, paid on the night");
    // The poster and the press kits are on « Communication » now, not here.
    await expect(canvas.queryByLabelText(/Poster for the night/)).toBeNull();
  },
};

// Set and soundcheck times (sprint 4, 12 Dec 2026): one dialog for every confirmed act, in running
// order; an empty time means "not decided yet".
export const SetTheTimes: Story = {
  args: { onSetTimes: fn(async () => true) },
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit the times" }));
    const dialog = within(canvasElement.ownerDocument.body).getByRole("dialog", { name: "Set and soundcheck times" });
    const soundcheck = within(dialog).getAllByLabelText("Soundcheck")[0];
    await userEvent.clear(soundcheck);
    await userEvent.type(soundcheck, "18:15");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save the times" }));
    await expect(args.onSetTimes).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "les-marees", soundcheck: "18:15" })]));
    await waitFor(() => expect(within(canvasElement.ownerDocument.body).queryByRole("dialog")).toBeNull());
  },
};

// The venue kept its usual times on its Profil: suggestions use its own changeover (25 min) and
// soundcheck length (20 min) instead of 15 and 30 (15 Dec 2026).
const noTimes = sampleVenueGig("en", "#");
export const SuggestFromUsualTimes: Story = {
  args: {
    onSetTimes: fn(async () => true),
    gig: { ...noTimes, usualTimesKept: true, usualGaps: { changeover: 25, soundcheck: 20 }, acts: noTimes.acts.map((a) => ({ ...a, soundcheck: undefined, setLength: undefined })), slots: noTimes.slots.map(() => ({ start: "", end: "" })) },
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: /times/i }));
    const dialog = within(canvasElement.ownerDocument.body).getByRole("dialog", { name: "Set and soundcheck times" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Suggest times" }));
    await expect(within(dialog).getByText(/25 minutes between acts/)).toBeVisible();
  },
};

export const DropOut: Story = {
  args: { gig: sampleVenueGig("en", "#", true) },
  play: async ({ canvas, args }) => {
    const notice = canvas.getByRole("region", { name: "The Low End dropped out" });
    await expect(notice).toHaveTextContent("Illness or injury");
    await userEvent.click(within(notice).getByRole("button", { name: "Confirm Velours" }));
    await expect(args.onConfirmSuggestion).toHaveBeenCalled();
    await expect(within(notice).getByRole("button", { name: "Go with 2 acts" })).toBeVisible();
  },
};

export const French: Story = { args: { copy: venueGigCopy("fr"), gig: sampleVenueGig("fr", "#", true) } };

export const Messages: Story = {
  render: () => <GigMessages copy={copy} lang="en" threads={sampleVenueThreads("en", "#")} noMessages={[{ name: "Mira Sol", href: "#" }]} moreInApplicants={4} />,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Conversations" });
    await expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Velours");
    // Applicants not written to yet: a strip of photos, one tap to write first.
    await expect(canvas.getByRole("link", { name: "Write to Mira Sol" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm Velours" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Yes, the kit is yours" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    // Answered: Velours stays on top (newest first), no turns.
    await userEvent.click(canvas.getByRole("link", { name: /Kiko & the Tides/ }));
    await expect(canvas.getByRole("heading", { name: "Kiko & the Tides" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /^Confirm/ })).toBeNull();
  },
};

// Every Confirm is held a few seconds with Undo before it's sent, and closing the tab meanwhile asks
// first (decisions 14 and 15 Dec 2026, as in Applicants). Velours here: the page can't be sure whether
// the act already said yes in another tab, so the hold doesn't depend on it.
const heldConfirm = fn();
export const MessagesConfirmHeld: Story = {
  render: () => <GigMessages copy={copy} lang="en" threads={sampleVenueThreads("en", "#")} noMessages={[]} moreInApplicants={0} onConfirm={heldConfirm} />,
  play: async ({ canvas }) => {
    const onConfirm = heldConfirm;
    onConfirm.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Confirm Velours" }));
    await expect(onConfirm).not.toHaveBeenCalled();
    await expect(canvas.getByRole("status")).toHaveTextContent("Confirming Velours…");
    const leaving = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    await expect(leaving()).toBe(true);
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("velours"), { timeout: 7000 });
    await expect(leaving()).toBe(false);
  },
};

// Undo during the hold: nothing is sent, and closing the tab no longer asks.
const undoneConfirm = fn();
export const MessagesConfirmUndo: Story = {
  render: () => <GigMessages copy={copy} lang="en" threads={sampleVenueThreads("en", "#")} noMessages={[]} moreInApplicants={0} onConfirm={undoneConfirm} />,
  play: async ({ canvas }) => {
    const onConfirm = undoneConfirm;
    onConfirm.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Confirm Velours" }));
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    await expect(event.defaultPrevented).toBe(false);
    await new Promise((r) => setTimeout(r, 5500));
    await expect(onConfirm).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button", { name: "Confirm Velours" })).toBeVisible();
  },
};

// An act withdrew: the venue reads the history, a note replaces the composer (can_send_message()).
export const MessagesClosed: Story = {
  render: () => {
    const [first, ...rest] = sampleVenueThreads("en", "#");
    const withdrawn = { ...first, status: "withdrawn" as const, strip: "Withdrawn · Velours withdrew the application", canConfirm: false, closed: "Velours withdrew, so this conversation is closed." };
    return <GigMessages copy={copy} lang="en" threads={[withdrawn, ...rest]} noMessages={[]} moreInApplicants={0} />;
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Velours withdrew, so this conversation is closed.")).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: "Write to Velours…" })).toBeNull();
  },
};

// The night's group chat (decision 29 Nov 2026), pinned above the conversations.
export const MessagesGroupChat: Story = {
  render: () => <GigMessages copy={copy} lang="en" threads={sampleVenueThreads("en", "#")} noMessages={[]} moreInApplicants={0} group={sampleVenueGroupChat("en")} groupCopy={groupChatCopy("en")} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("link", { name: /Tue 15 Sept · Indie concert/ }));
    await expect(canvas.getByRole("heading", { name: "Tue 15 Sept · Indie concert" })).toBeVisible();
    await expect(canvas.getByText("Les Marées, The Low End")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Write to everyone…" }), "Dinner at 19:00.{Enter}");
    await expect(canvas.getByText("Dinner at 19:00.")).toBeVisible();
  },
};

// Before the venue writes: the row offers to start it, the chat explains what it's for.
export const MessagesGroupChatNotStarted: Story = {
  render: () => <GigMessages copy={copy} lang="en" threads={sampleVenueThreads("en", "#")} noMessages={[]} moreInApplicants={0} group={sampleVenueGroupChat("en", false)} groupCopy={groupChatCopy("en")} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("link", { name: /Write once to the 2 confirmed acts/ })).toHaveTextContent("Start a group chat");
    await userEvent.click(canvas.getByRole("link", { name: /Tue 15 Sept · Indie concert/ }));
    await expect(canvas.getByText(/One message for every act on the lineup/)).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Write the first message to everyone…" })).toBeVisible();
  },
};

// Phones (Wonder: Venue Mobile Messages and Thread): the list first, a conversation opens full
// screen over it with a back arrow. Switch the toolbar's viewport to see it at phone size.
export const MessagesPhone: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => <GigMessages copy={copy} lang="en" threads={sampleVenueThreads("en", "#")} noMessages={[{ name: "Mira Sol", href: "#" }]} moreInApplicants={4} group={sampleVenueGroupChat("en")} groupCopy={groupChatCopy("en")} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("link", { name: /Kiko & the Tides/ }));
    await expect(canvas.getByRole("heading", { name: "Kiko & the Tides" })).toBeVisible();
  },
};

// « Communication », its own tab (round 2026-12-15-3, decided): the poster and the press kits, as
// plain sections. The venue can switch to one poster per act (Mía, 15 Dec 2026).
function CommunicationTab({ perAct, addedBy }: { perAct?: boolean; addedBy?: string }) {
  const gig = sampleVenueGig("fr", "2026-09-01");
  const tabs = applicantsCopy("fr").tabs;
  return (
    <div className="min-h-dvh bg-background">
      <CallPageHeader
        lang="fr"
        title={gig.title}
        status="filled"
        subtitle="mar. 15 septembre · Ouverture 20:00"
        current="communication"
        copy={tabs}
        tabs={{ overview: { href: "#" }, communication: { href: "#" }, applicants: { href: "#" }, messages: { href: "#" } }}
      />
      <div className="mx-auto w-full max-w-3xl px-inset-lg py-lg">
        <CommunicationPanel bare copy={venueGigCopy("fr")} lang="fr" acts={gig.acts} poster={addedBy ? { name: "affiche-garage.jpg" } : gig.poster} posterAddedBy={addedBy} perAct={perAct} onPerActChange={fn()} onVenueOnlyChange={fn()} onPosterChange={fn()} onActPosterChange={fn()} onPosterRemove={fn()} onActPosterRemove={fn()} onRequestKit={fn()} onDownloadKit={fn()} />
      </div>
    </div>
  );
}

export const Communication: Story = {
  render: () => <CommunicationTab />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("link", { name: "Communication" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("heading", { name: "Affiche" })).toBeVisible();
    // Acts can add posters by default.
    await expect(canvas.getByRole("switch", { name: "Seul le lieu ajoute les affiches" })).toHaveAttribute("aria-checked", "false");
    await userEvent.click(canvas.getByRole("switch", { name: "Une affiche par groupe" }));
    await expect(canvas.getByRole("heading", { name: "Affiches" })).toBeVisible();
    await expect(canvas.getAllByText("Pas encore d’affiche").length).toBeGreaterThan(0);
  },
};
export const CommunicationPosterByAnAct: Story = {
  render: () => <CommunicationTab addedBy="The Low End" />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("affiche-garage.jpg · ajoutée par The Low End")).toBeVisible();
    // A mistake: removed without replacing it.
    await userEvent.click(canvas.getByRole("button", { name: /Retirer/ }));
    await expect(canvas.getByText("Ajouter l’affiche", { exact: false })).toBeVisible();
    await expect(canvas.queryByText(/ajoutée par The Low End/)).toBeNull();
  },
};
